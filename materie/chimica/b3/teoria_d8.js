/* Teoria del Blocco 3 · dispense 8 e 8 bis (nomenclatura), 16 + 54 slide.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d8_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C;

function box(x, y, w, h, c, a, b) { return T.riq(x, y, w, h, { c: c }) + s(x + w / 2, y + (b ? h / 2 - 3 : h / 2 + 5), a, { a: 'middle', b: 1, g: 13.5 }) + (b ? s(x + w / 2, y + h / 2 + 15, b, { a: 'middle', g: 13 }) : ''); }
function figIoni() {
 return T.svg(336, 232, 'Mappa: catione più anione dà il composto; con H il composto è un acido, con OH un idrossido, negli altri casi un sale o un ossido',
  box(8, 8, 150, 48, C.d, 'catione +', 'metallo, NH₄⁺, H⁺') + box(178, 8, 150, 48, C.p, 'anione −', '-uro, -ato, -ito, OH⁻') +
  T.freccia(84, 58, 140, 88, C.mu) + T.freccia(252, 58, 196, 88, C.mu) + box(78, 92, 180, 36, C.s, 'composto neutro') +
  [['H⁺ + …', 'acido'], ['… + OH⁻', 'idrossido'], ['… + O²⁻', 'ossido'], ['il resto', 'sale']].map(function (q, i) { var x = 6 + i * 82; return T.freccia(168, 130, x + 39, 160, C.mu) + box(x, 164, 78, 54, C.tx, q[1], q[0]); }).join(''));
}
function figIncrocio() {
 return T.svg(336, 172, 'Incrocio delle cariche: Al tre più e O due meno danno Al2O3', s(92, 58, 'Al', { a: 'middle', b: 1, g: 34 }) + s(124, 38, '3+', { a: 'middle', b: 1, g: 19, c: C.d }) + s(212, 58, 'O', { a: 'middle', b: 1, g: 34 }) + s(240, 38, '2−', { a: 'middle', b: 1, g: 19, c: C.p }) +
  T.freccia(136, 48, 206, 124, C.d) + T.freccia(248, 48, 162, 126, C.p) + s(148, 142, 'Al', { a: 'end', b: 1, g: 34 }) + s(150, 150, '2', { b: 1, g: 20, c: C.p }) + s(170, 142, 'O', { b: 1, g: 34 }) + s(196, 150, '3', { b: 1, g: 20, c: C.d }) + s(262, 140, 'carica 0', { g: 13.5 }));
}
function figFamiglie() {
 var r = function (y, a, b, c, d, k) { return box(6, y, 92, 48, k, a, b) + T.freccia(100, y + 24, 122, y + 24, C.tx) + box(124, y, 92, 48, k, c[0], c[1]) + T.freccia(218, y + 24, 240, y + 24, C.tx) + box(242, y, 90, 48, k, d[0], d[1]); };
 return T.svg(338, 176, 'Due famiglie: metallo, ossido basico, idrossido; non metallo, anidride, ossoacido', s(111, 18, '+ O₂', { a: 'middle', g: 13 }) + s(229, 18, '+ H₂O', { a: 'middle', g: 13 }) + r(30, 'metallo', 'Ca', ['ossido', 'CaO'], ['idrossido', 'Ca(OH)₂'], C.d) + r(108, 'non metallo', 'S', ['anidride', 'SO₃'], ['ossoacido', 'H₂SO₄'], C.p));
}
function figSale() {
 return T.svg(336, 194, 'Dall’acido al sale: togli gli H, resta l’anione; metti il metallo; -ico diventa -ato e -oso diventa -ito',
  box(6, 8, 96, 48, C.p, 'H₂SO₄', 'solforico') + T.freccia(104, 32, 126, 32, C.tx) + box(128, 8, 84, 48, C.p, 'SO₄²⁻', 'solfato') + T.freccia(214, 32, 236, 32, C.tx) + box(238, 8, 92, 48, C.s, 'CaSO₄', 'solfato di Ca') + s(114, 74, 'via gli H', { a: 'middle', g: 13 }) + s(226, 74, 'dentro il metallo', { a: 'middle', g: 13 }) +
  [['-idrico', '-uro'], ['-ico', '-ato'], ['-oso', '-ito']].map(function (q, i) { var x = 8 + i * 110; return box(x, 96, 100, 34, C.p, q[0]) + T.freccia(x + 50, 132, x + 50, 150, C.tx) + box(x, 154, 100, 34, C.s, q[1]); }).join(''));
}
function figAcqua() {
 return T.svg(336, 186, 'Anidride fosforica con una, due o tre molecole d’acqua: acido meta, piro, orto', box(6, 8, 76, 170, C.p, 'P₂O₅', 'anidride') + [['+ 1 H₂O', '2 HPO₃', 'meta'], ['+ 2 H₂O', 'H₄P₂O₇', 'piro'], ['+ 3 H₂O', '2 H₃PO₄', 'orto']].map(function (q, i) { var y = 8 + i * 60; return T.freccia(84, y + 29, 176, y + 29, C.tx) + box(180, y, 150, 50, C.s, q[1], 'acido ' + q[2] + 'fosforico') + s(100, y + 20, q[0], { g: 13 }); }).join(''));
}

SITO.teoria('chimica', 'b3', {
'd8': { filo: 'La nomenclatura sembra un elenco telefonico. In realtà è <b>montaggio</b>: impari una ventina di ioni, poi ogni composto è un pezzo positivo più un pezzo negativo, in quantità tali da fare zero. Il nome dice quali pezzi, il numero di ossidazione dice quale versione.' },

'd8-1': { domanda: 'Quanti nomi devi davvero sapere a memoria?', pezzi: [
 ['h', 'Una ventina di mattoncini'],
 ['p', 'Quasi ogni composto inorganico è <b>catione + anione</b>. Impara gli ioni, e i nomi dei composti li costruisci. Non serve memorizzare che K₂SO₄ è solfato di potassio, se sai K⁺ e SO₄²⁻.'],
 ['fig', figIoni(), 'Tutta la dispensa in un disegno. Il tipo di composto dipende da quali due pezzi hai unito.'],
 ['h', 'I cationi'],
 ['ul', ['<b>Un solo n.o.</b>: «ione» + nome. Na⁺ ione sodio, Ca²⁺ ione calcio.', '<b>Più n.o.</b>: bisogna dire quale. Moderno: Fe²⁺ ferro(II), Fe³⁺ ferro(III). Tradizionale: <b>-oso</b> per il più basso, <b>-ico</b> per il più alto. Ferroso e ferrico, rameoso e rameico.', '<b>Poliatomici</b>, desinenza <b>-onio</b>: NH₄⁺ ammonio, PH₄⁺ fosfonio, AsH₄⁺ arsonio, H₃O⁺ idrossonio.']],
 ['idea', '-<b>o</b>so è il più picc<b>o</b>lo. E attenzione: «-oso» non vuol dire «+2». Per il ferro è +2, per il rame è +1.'],
 ['int', 'H₃O⁺ è «idrossonio» nella dispensa 8 e «ossonio» nella 8 bis. Trovi anche «idronio». Sono tutti lo stesso ione.'],
 ['h', 'Gli anioni di un solo atomo: -uro'],
 ['p', 'Fluoruro F⁻, cloruro Cl⁻, bromuro Br⁻, ioduro I⁻, solfuro S²⁻, fosfuro P³⁻, idruro H⁻, carburo C⁴⁻. Eccezioni: <b>nitruro</b> N³⁻ e <b>ossido</b> O²⁻. La carica è quanto manca all’ottetto: S è del gruppo VI, 8 − 6 = 2.'],
 ['slide', 'La slide 5 scrive il perossido come «O⁻». Lo ione è <b>O₂²⁻</b>: due ossigeni legati fra loro, con −1 a testa. Sul foglio scrivi quello, come fa giustamente la 8 bis.'],
 ['h', 'Gli anioni con l’ossigeno'],
 ['p', 'Qui il corso usa <b>due sistemi insieme</b>. Il nome moderno conta gli ossigeni e mette il n.o. fra parentesi, con <b>-ato sempre</b>. Quello tradizionale usa <b>-ito</b> e <b>-ato</b>.'],
 ['tab', ['Ione', 'Tradizionale', 'Moderno', 'n.o.'], [
  ['NO₂⁻', 'nitrito', 'diossonitrato(III)', 'N +3'], ['NO₃⁻', 'nitrato', 'triossonitrato(V)', 'N +5'],
  ['SO₃²⁻', 'solfito', 'triossosolfato(IV)', 'S +4'], ['SO₄²⁻', 'solfato', 'tetraossosolfato(VI)', 'S +6'],
  ['CO₃²⁻', 'carbonato', 'triossocarbonato', 'C +4'], ['PO₄³⁻', '(orto)fosfato', 'tetraossofosfato(V)', 'P +5'],
  ['ClO⁻', 'ipoclorito', 'monossoclorato(I)', 'Cl +1'], ['ClO₂⁻', 'clorito', 'diossoclorato(III)', 'Cl +3'],
  ['ClO₃⁻', 'clorato', 'triossoclorato(V)', 'Cl +5'], ['ClO₄⁻', 'perclorato', 'tetraossoclorato(VII)', 'Cl +7']]],
 ['err', 'Leggere «solfato(IV)» e pensare al solfato. È il <b>solfito</b>, SO₃²⁻: nel sistema moderno comanda il numero, non la desinenza.'],
 ['slide', 'Nella tabella di slide 6, ClO₃⁻ e ClO₄⁻ hanno come nome tradizionale «clorico» e «perclorico». Quelli sono gli <b>acidi</b>. Gli ioni sono clorato e perclorato, come scrive la 8 bis.'],
 ['ul', ['<b>Con un H rimasto</b>: HCO₃⁻ idrogenocarbonato (bicarbonato), HSO₄⁻ idrogenosolfato (bisolfato), HS⁻ idrogenosolfuro. L’H⁺ toglie una carica negativa.', '<b>Fuori schema</b>: OH⁻ idrossido, CN⁻ cianuro.']],
 ['es', 'quale carica?', 'Perché HPO₄²⁻ ha carica −2?', ['PO₄³⁻ ha −3. Ogni H⁺ aggiunto: +1.', '−3 + 1 = −2.'], 'Con un altro H: H₂PO₄⁻. Con il terzo: H₃PO₄, neutro.'],
 ['err', 'Confondere solf<b>uro</b> S²⁻, solf<b>ito</b> SO₃²⁻, solf<b>ato</b> SO₄²⁻. -uro: niente ossigeno. -ito: meno ossigeno. -ato: di più.'],
 ['ricorda', ['Gli anioni -uro con la carica.', 'Le coppie nitrito/nitrato e solfito/solfato con n.o.', 'I quattro del cloro.', 'La regola di -oso e -ico.']],
 ['prova', [
  ['Cu⁺ e Cu²⁺?', 'Rameoso, rame(I); rameico, rame(II).'],
  ['Triossosolfato(IV)?', 'SO₃²⁻, il solfito.'],
  ['Nitruro, nitrito, nitrato?', 'N³⁻, NO₂⁻, NO₃⁻.']]]
] },

'd8-2': { domanda: 'Alluminio e ossigeno: perché proprio Al₂O₃ e non AlO?', pezzi: [
 ['h', 'La somma deve fare zero'],
 ['p', 'Al vuole perdere 3 elettroni, O vuole prenderne 2. In coppia uno a uno, ne avanzerebbe uno. Serve che dati e presi siano <b>uguali</b>: 2 Al ne danno 6, 3 O ne prendono 6.'],
 ['fig', figIncrocio(), 'La scorciatoia: la carica di uno diventa l’indice dell’altro. Poi semplifica.'],
 ['es', 'incrociare e semplificare', 'Mg con O; Ca con Cl; Pb(IV) con O.', ['<b>Mg²⁺, O²⁻.</b> Incrocio: Mg₂O₂, cioè <b>MgO</b>.', '<b>Ca²⁺, Cl⁻.</b> <b>CaCl₂</b>. L’1 non si scrive.', '<b>Pb⁴⁺, O²⁻.</b> Pb₂O₄, cioè <b>PbO₂</b>.'], 'Si semplifica nei composti ionici e negli ossidi. Non in H₂O₂ o Na₂O₂, dove O₂²⁻ è un pezzo unico.'],
 ['h', 'Scrivi in un verso, leggi nell’altro'],
 ['p', 'Nella <b>formula</b> va per primo il meno elettronegativo, nel <b>nome</b> si parte dal secondo. NaCl: «cloruro <b>di</b> sodio».'],
 ['tab', ['Composto', 'Con i prefissi', 'Con il n.o.', 'Tradizionale'], [
  ['FeCl₂', 'dicloruro di ferro', 'cloruro di ferro(II)', 'cloruro ferroso'], ['FeCl₃', 'tricloruro di ferro', 'cloruro di ferro(III)', 'cloruro ferrico'],
  ['Fe₂O₃', 'triossido di diferro', 'ossido di ferro(III)', 'ossido ferrico'], ['CO₂', 'diossido di carbonio', 'ossido di carbonio(IV)', 'anidride carbonica'],
  ['N₂O₅', 'pentossido di diazoto', 'ossido di azoto(V)', 'anidride nitrica']]],
 ['idea', 'I tre sistemi rispondono a domande diverse. I <b>prefissi</b> contano gli atomi: leggi e scrivi. Il <b>numero romano</b> dice il n.o.: devi ricavare gli indici. Il <b>tradizionale</b> dice «il più alto» o «il più basso»: devi sapere quali n.o. ha quell’elemento.'],
 ['p', 'Prefissi: mono 1, di 2, tri 3, tetra 4, penta 5, esa 6, epta 7. «Mono» spesso si sottintende. Se il metallo ha un solo n.o. (Na, Ca, Al, Zn) non serve specificare: ossido di alluminio e basta.'],
 ['es', 'dalla formula al nome', 'Cu₂O e SnCl₄.', ['<b>Cu₂O.</b> 2x − 2 = 0, x = +1. Ossido di rame(I), ossido rameoso, monossido di dirame.', '<b>SnCl₄.</b> x − 4 = 0, x = +4. Cloruro di stagno(IV), tetracloruro di stagno.'], 'Il 2 di Cu₂O è l’indice, il (I) è il n.o. Non c’entrano fra loro.'],
 ['es', 'dal nome alla formula', 'Solfuro di ferro(III).', ['<b>Pezzi.</b> Fe³⁺ e S²⁻.', '<b>Incrocio.</b> Fe₂S₃.', '<b>Controllo.</b> 2 · 3 = 6 positive, 3 · 2 = 6 negative.'], 'Con il numero romano gli indici non sono scritti: li ricavi.'],
 ['h', 'I composti dell’idrogeno'],
 ['ul', ['<b>Con un metallo</b>, H vale −1: <b>idruri</b>. LiH idruro di litio, MgH₂ idruro di magnesio.', '<b>Con alogeni e zolfo</b>, H vale +1 e va per primo: <b>idracidi</b>. HCl cloruro di idrogeno, in acqua «acido clor<b>idrico</b>». H₂S acido solfidrico.', '<b>Nomi propri</b>: H₂O acqua, NH₃ ammoniaca, CH₄ metano.']],
 ['err', 'Scambiare indice e n.o.: Fe₂O₃ non è «ossido di ferro(II)» perché c’è un 2.'],
 ['err', 'Scrivere la carica nella formula finale: NaCl, non Na⁺Cl⁻.'],
 ['err', 'Chiamare CO «diossido» o CO₂ «monossido»: il prefisso conta gli O.'],
 ['ricorda', ['Il metodo dell’incrocio e quando semplifichi.', 'I tre nomi di Fe₂O₃.', 'Che cosa dice ciascun sistema.', 'Idruro o idracido: come distingui.']],
 ['prova', [
  ['Nitruro di magnesio?', 'Mg²⁺ e N³⁻: Mg₃N₂.'],
  ['PbO₂ in tre modi?', 'Diossido di piombo, ossido di piombo(IV), ossido piombico.'],
  ['SO₃?', 'Triossido di zolfo, ossido di zolfo(VI), anidride solforica.']]]
] },

'd8-3': { domanda: 'Da CaO nasce una base e da SO₃ un acido. Basta aggiungere acqua. Chi decide?', pezzi: [
 ['h', 'Due famiglie parallele'],
 ['p', 'Decide l’elemento. <b>Metallo + O₂</b> dà un <b>ossido basico</b>; con acqua, un <b>idrossido</b>, cioè una base. <b>Non metallo + O₂</b> dà un’<b>anidride</b> (ossido acido); con acqua, un <b>ossoacido</b>. Lo schema è della 8 bis e tiene insieme mezza dispensa.'],
 ['fig', figFamiglie(), 'Due binari, stessi passi. Il n.o. dell’elemento <b>non cambia</b> lungo la riga: Ca resta +2, S resta +6.'],
 ['h', 'Gli idrossidi: conta gli OH'],
 ['p', 'Tanti OH⁻ quanto il n.o. del metallo: NaOH, Ca(OH)₂, Al(OH)₃. Fe(OH)₂ è idrossido ferroso o di ferro(II), Fe(OH)₃ ferrico o di ferro(III). Le <b>parentesi</b> servono quando gli OH sono più di uno: CaOH₂ vorrebbe dire due H e un O.'],
 ['h', 'Le anidridi: -osa, -ica, ipo-, per-'],
 ['tab', ['n.o. disponibili', 'Come si chiama', 'Esempio'], [
  ['uno', '-ica', 'B₂O₃ borica, CO₂ carbonica'], ['due', '-osa il basso, -ica l’alto', 'SO₂ solforosa, SO₃ solforica'], ['quattro', 'ipo…osa, -osa, -ica, per…ica', 'Cl₂O, Cl₂O₃, Cl₂O₅, Cl₂O₇: +1, +3, +5, +7']]],
 ['idea', '<b>Ipo</b>tensione: sotto. <b>Iper</b>tensione: sopra. Ipo- va sotto -oso, per- va sopra -ico.'],
 ['h', 'Gli acidi: stesso aggettivo, più acqua'],
 ['p', 'Somma gli atomi dell’anidride e di H₂O, scrivi nell’ordine <b>H, elemento, O</b>, semplifica. L’aggettivo resta: anidride solfor<b>ica</b>, acido solfor<b>ico</b>.'],
 ['es', 'costruire l’acido', 'SO₃, N₂O₅, Cl₂O più acqua.', ['<b>SO₃ + H₂O.</b> H₂SO₄, solforico.', '<b>N₂O₅ + H₂O.</b> H₂N₂O₆, cioè 2 HNO₃: nitrico.', '<b>Cl₂O + H₂O.</b> H₂Cl₂O₂, cioè 2 HClO: ipocloroso.'], 'Controlla il n.o.: in HNO₃ è 6 − 1 = +5, come nell’anidride.'],
 ['tab', ['Acido', 'Tradizionale', 'Moderno (slide 13–14)'], [
  ['H₂SO₃', 'solforoso', 'triossosolfato di diidrogeno, solfato(IV) di idrogeno'], ['H₂SO₄', 'solforico', 'tetraossosolfato di diidrogeno, solfato(VI) di idrogeno'],
  ['HNO₂', 'nitroso', 'nitrato(III) di idrogeno'], ['HNO₃', 'nitrico', 'nitrato(V) di idrogeno'], ['H₂CO₃', 'carbonico', 'carbonato(IV) di idrogeno'],
  ['HClO', 'ipocloroso', 'clorato(I) di idrogeno'], ['HClO₄', 'perclorico', 'clorato(VII) di idrogeno']]],
 ['p', 'Il nome moderno tratta l’acido come un sale di idrogeno: anione + «di idrogeno».'],
 ['es', 'dal nome alla formula', 'Acido clorico.', ['<b>-ico</b>, senza per-: Cl +5.', '<b>Anione.</b> ClO₃⁻: 5 − 6 = −1.', '<b>Un H⁺.</b> HClO₃.'], 'Il numero di H è la carica dell’anione.'],
 ['int', 'Non tutti gli ossidi stanno al loro posto. CO e NO non danno acidi con l’acqua (sono detti neutri). E alcuni ossidi, come Al₂O₃ e Cr₂O₃, fanno sia da acidi che da basi: sono <b>anfoteri</b>, li trovi in d8-5.'],
 ['err', 'Chiamare «anidride» un ossido di metallo: CaO è ossido di calcio.'],
 ['err', 'Far cambiare n.o. aggiungendo acqua: da SO₂ (+4) viene H₂SO₃ (+4), mai H₂SO₄.'],
 ['err', 'Confondere acido clor<b>idrico</b> HCl con clor<b>ico</b> HClO₃. -idrico: niente ossigeno.'],
 ['ricorda', ['Le due righe dello schema, con un esempio.', 'I quattro acidi del cloro.', 'Come costruisci HNO₃ dall’anidride.', 'Quando servono le parentesi.']],
 ['prova', [
  ['Che acido viene da N₂O₃?', 'HNO₂, nitroso: N +3.'],
  ['Idrossido di piombo(IV)?', 'Pb(OH)₄, idrossido piombico.'],
  ['HBrO₄, per analogia?', 'Acido perbromico: Br +7.']]]
] },

'd8-4': { domanda: 'Solfato, solfito, solfuro di sodio: come non confonderli mai più?', pezzi: [
 ['h', 'Un sale ha un genitore acido'],
 ['p', 'Prendi un acido, togli gli H⁺, mettici un metallo. Il nome del sale dice <b>da quale acido viene</b>. Basta tradurre la desinenza.'],
 ['fig', figSale(), 'Tre traduzioni, sempre quelle. I prefissi ipo- e per- restano com’erano.'],
 ['idea', 'Per ricordare: «<b>ico</b> diventa <b>ato</b>, <b>oso</b> diventa <b>ito</b>». Acido sbagliato, sale sbagliato: parti sempre dall’acido.'],
 ['tab', ['Acido', 'Anione', 'Sale di sodio'], [['H₂S solfidrico', 'S²⁻', 'Na₂S solfuro'], ['H₂SO₃ solforoso', 'SO₃²⁻', 'Na₂SO₃ solfito'], ['H₂SO₄ solforico', 'SO₄²⁻', 'Na₂SO₄ solfato'], ['HClO ipocloroso', 'ClO⁻', 'NaClO ipoclorito'], ['HClO₄ perclorico', 'ClO₄⁻', 'NaClO₄ perclorato']]],
 ['h', 'Scrivere la formula'],
 ['p', 'Stesso incrocio dei composti binari, ma l’anione è un <b>blocco</b>: non si smonta. Se ne serve più di uno, parentesi.'],
 ['es', 'solfato di ferro(III)', 'Dal nome alla formula.', ['<b>Pezzi.</b> Fe³⁺ e SO₄²⁻.', '<b>Incrocio.</b> Fe₂(SO₄)₃.', '<b>Controllo.</b> 2 · 3 = 6 e 3 · 2 = 6.'], 'Il 4 dentro la parentesi appartiene al solfato e non si tocca.'],
 ['es', 'dalla formula al nome', 'Cu(NO₃)₂ e Na₂SO₃.', ['<b>Cu(NO₃)₂.</b> Due NO₃⁻, quindi Cu²⁺: nitrato di rame(II), nitrato rameico.', '<b>Na₂SO₃.</b> 2 + x − 6 = 0, x = +4: solfito di sodio, solfato(IV) di sodio.'], 'Prima riconosci il blocco. Il metallo prende quello che resta.'],
 ['h', 'Come si preparano'],
 ['p', 'Un pezzo «metallico» più un pezzo «non metallico», in tutte le combinazioni. La più comune è la <b>neutralizzazione</b>.'],
 ['tab', ['Chi con chi', 'Esempio della 8 bis'], [['metallo + non metallo', '2 K + F₂ → 2 KF'], ['ossido + anidride', 'MgO + SO₃ → MgSO₄'], ['idrossido + acido', 'Ca(OH)₂ + H₂CO₃ → CaCO₃ + 2 H₂O'], ['ossido + acido', 'Na₂O + H₂SO₃ → Na₂SO₃ + H₂O'], ['idrossido + anidride', '2 KOH + SO₂ → K₂SO₃ + H₂O']]],
 ['p', 'Il n.o. non cambia mai in queste ultime quattro: da SO₂ (+4) viene un <b>solfito</b>, da SO₃ (+6) un <b>solfato</b>.'],
 ['h', 'Sali a metà strada'],
 ['ul', ['<b>Acidi</b>: qualche H è rimasto. NaHCO₃ idrogenocarbonato di sodio (<b>bicarbonato</b>), KHSO₄ idrogenosolfato di potassio (bisolfato).', '<b>Basici</b>: qualche OH è rimasto. Mg(OH)Cl, cloruro (mono)basico di magnesio.']],
 ['p', 'Il «bi» di bicarbonato <b>non</b> vuol dire due carbonati: è un nome antico, rimasto. Bicarbonato è HCO₃⁻, con carica −1.'],
 ['es', 'un sale acido', 'Idrogenofosfato di calcio, con HPO₄²⁻.', ['Ca²⁺ e HPO₄²⁻: stessa carica.', 'Uno a uno: CaHPO₄.'], 'L’H fa parte del blocco.'],
 ['slide', 'Slide 16: «triossocarbonato di ferro» per FeCO₃ non dice il n.o. del ferro. Si ricava (+2, carbonato ferroso), ma nel tuo nome mettilo: carbonato di ferro(II).'],
 ['err', 'Dimenticare le parentesi: CaNO₃₂ non significa niente. Ca(NO₃)₂.'],
 ['err', 'Semplificare dentro il blocco: in Na₂S₂O₃ il 2 di S è dell’anione.'],
 ['err', 'Dire che il bicarbonato di sodio è Na(CO₃)₂. È NaHCO₃.'],
 ['ricorda', ['Le tre traduzioni di desinenza.', 'Na₂S, Na₂SO₃, Na₂SO₄ con acido e nome.', 'Solfato di ferro(III) da zero.', 'Che cosa sono un sale acido e uno basico.']],
 ['prova', [
  ['Fosfato di calcio?', 'Ca²⁺ e PO₄³⁻: Ca₃(PO₄)₂.'],
  ['KClO₃, KClO, KCl?', 'Clorato, ipoclorito, cloruro di potassio.'],
  ['(NH₄)₂SO₄?', 'Solfato di ammonio: due NH₄⁺ per un SO₄²⁻.']]]
] },

'd8-5': { domanda: 'E i casi strani: metafosfato, permanganato, [Co(NH₃)₆]Cl₃?', pezzi: [
 ['p', 'Questa unità raccoglie le parti della 8 bis che escono dallo schema. Prima assicurati di avere salde le quattro precedenti: questi nomi vengono dopo.'],
 ['h', 'Meta, piro, orto'],
 ['p', 'P, As e Sb possono prendere <b>quantità diverse d’acqua</b>, sempre con lo stesso n.o. Tre acidi diversi, un solo aggettivo: serve un prefisso.'],
 ['fig', figAcqua(), 'P vale +5 in tutti e tre. Cambia solo l’acqua. «Acido fosforico» da solo vuol dire orto.'],
 ['es', 'costruirli e controllare', 'P₂O₅ con 1, 2, 3 molecole d’acqua.', ['<b>1.</b> H₂P₂O₆, cioè 2 HPO₃.', '<b>2.</b> H₄P₂O₇. Non si semplifica.', '<b>3.</b> H₆P₂O₈, cioè 2 H₃PO₄.', '<b>n.o. nel piro.</b> 4 + 2x − 14 = 0: x = +5.'], 'Gli anioni: metafosfato PO₃⁻, pirofosfato P₂O₇⁴⁻, ortofosfato PO₄³⁻.'],
 ['p', '<b>Tio-</b>: uno S al posto di un O. Da H₂SO₄ viene H₂S₂O₃, acido tiosolforico; il sale è tiosolfato.'],
 ['h', 'Perossidi e superossidi'],
 ['tab', ['', 'Ione', 'n.o. di O', 'Esempio'], [['ossido', 'O²⁻', '−2', 'Na₂O'], ['perossido', 'O₂²⁻', '−1', 'Na₂O₂, H₂O₂, BaO₂'], ['superossido', 'O₂⁻', '−½', 'KO₂']]],
 ['p', 'Come distingui BaO₂ da un normale diossido? Guardi il metallo: Ba può essere <b>solo</b> +2. Con O a −2 dovrebbe essere +4: impossibile, quindi è un perossido. PbO₂ invece è un ossido, perché Pb arriva a +4.'],
 ['h', 'Gli ossidi dell’azoto'],
 ['p', 'Nome tradizionale fuori dalle regole (slide 22 della 8 bis):'],
 ['tab', ['Formula', 'n.o.', 'Tradizionale'], [['N₂O', '+1', 'protossido di azoto'], ['NO', '+2', 'ossido di azoto'], ['N₂O₃', '+3', 'anidride nitrosa'], ['NO₂', '+4', 'diossido di azoto; N₂O₄ è l’ipoazotide'], ['N₂O₅', '+5', 'anidride nitrica']]],
 ['h', 'Gli anfoteri: cromo e manganese'],
 ['p', 'Lo stesso elemento può fare da metallo o da non metallo secondo il n.o.: <b>basso si comporta da metallo</b> (ossidi basici, cationi), <b>alto da non metallo</b> (anidridi, anioni), <b>in mezzo</b> tutte e due.'],
 ['tab', ['', 'Basso', 'In mezzo', 'Alto'], [['Cr', '+2: CrO', '+3: Cr₂O₃ anfotero', '+6: CrO₃, cromato CrO₄²⁻, dicromato Cr₂O₇²⁻'], ['Mn', '+2: MnO', '+4: MnO₂ anfotero', '+6: manganato MnO₄²⁻; +7: permanganato MnO₄⁻']]],
 ['es', 'manganato o permanganato?', 'K₂MnO₄ e KMnO₄.', ['<b>K₂MnO₄.</b> 2 + x − 8 = 0: +6, manganato.', '<b>KMnO₄.</b> 1 + x − 8 = 0: +7, <b>per</b>manganato.'], 'Stessi quattro ossigeni, carica diversa. Conta i potassi.'],
 ['h', 'I complessi, in breve'],
 ['p', 'Un metallo al centro (accetta coppie) e attorno i <b>leganti</b> (le donano): NH₃, H₂O, Cl⁻. Il gruppo sta fra parentesi quadre e si comporta come un unico ione. Quanti atomi sono legati al centro è il numero di coordinazione.'],
 ['ul', ['Prima i <b>leganti</b> con il prefisso, poi il <b>metallo</b> con il n.o.', 'NH₃ «ammino», H₂O «acquo», Cl⁻ «cloro».', 'Se il complesso è un <b>anione</b>, il metallo finisce in <b>-ato</b>.']],
 ['es', 'leggere un complesso', '[Co(NH₃)₆]Cl₃ e K₂[HgCl₄].', ['<b>Primo.</b> Fuori 3 Cl⁻, quindi il complesso è 3+. NH₃ è neutra: Co +3. Cloruro di esaamminocobalto(III).', '<b>Secondo.</b> Fuori 2 K⁺, quindi 2−. x − 4 = −2: Hg +2. Tetracloromercurato(II) di potassio.'], 'Prima la carica della parentesi, poi il n.o. del metallo.'],
 ['err', 'Trattare NO₂ e NO₂⁻ come la stessa cosa: una è una molecola (N +4), l’altra lo ione nitrito (N +3).'],
 ['err', 'Contare i Cl <b>dentro</b> la parentesi quadra come ioni liberi. Quelli sono legati al metallo.'],
 ['ricorda', ['Meta, piro, orto: quanta acqua.', 'Come riconosci un perossido.', 'Cromato e dicromato, manganato e permanganato.', 'Il nome di [Co(NH₃)₆]Cl₃.']],
 ['prova', [
  ['n.o. di Cr in Cr₂O₇²⁻ e CrO₄²⁻?', '+6 in entrambi: fra loro non c’è redox.'],
  ['Na₂O₂ o Na₂O: quale è il perossido?', 'Na₂O₂: ogni O vale −1.'],
  ['[Cu(NH₃)₄]Cl₂?', 'Cloruro di tetraamminorame(II).']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
