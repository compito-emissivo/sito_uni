/* Teoria del Blocco 4 · dispensa 10 (stati di aggregazione), 13 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d10_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figStati() {
 var P = [[], [], []], i;
 for (i = 0; i < 20; i++) P[0].push([34 + (i % 5) * 18, 126 - Math.floor(i / 5) * 18]);
 [[32, 126], [51, 124], [71, 127], [90, 124], [109, 126], [41, 107], [61, 108], [82, 106], [101, 108], [34, 90], [54, 91], [74, 89], [94, 90], [112, 91]].forEach(function (p) { P[1].push(p); });
 [[36, 52], [80, 42], [110, 74], [52, 88], [88, 104], [38, 122], [112, 124]].forEach(function (p) { P[2].push(p); });
 return [['Solido', 'vince l’attrazione', 'E_c ≪ |E_p|'], ['Liquido', 'pareggio', 'E_c ≈ |E_p|'], ['Gas', 'vince il movimento', 'E_c ≫ |E_p|']].map(function (z, k) {
  var h = s(72, 18, z[0], { a: 'middle', b: 1 }) + '<path d="M20 30V136H124V30" fill="none" stroke="var(--tx)" stroke-width="2"/>';
  P[k].forEach(function (p, j) { h += T.palla(p[0], p[1], 7, C.p) + (k === 2 ? T.freccia(p[0], p[1] - 8, p[0] + (j % 2 ? 11 : -11), p[1] - 20, C.s) : ''); });
  return T.svg(144, 188, z[0] + ': ' + z[1], h + s(72, 158, z[1], { a: 'middle', g: 13 }) + s(72, 180, z[2], { a: 'middle', b: 1, c: C.s }));
 });
}
/* Diagramma P–T schematico. inc = -1 pendenza negativa (acqua), +1 positiva. */
function figFasi(tit, inc, tr, cr, un) {
 var x3 = 130, y3 = 150, x = x3 + inc * 34, h = s(170, 18, tit, { a: 'middle', b: 1 }) + T.freccia(50, 206, 324, 206, C.tx) + T.freccia(50, 206, 50, 28, C.tx) + s(320, 226, 'T', { a: 'end', g: 13 }) + s(58, 38, 'P', { g: 13 });
 h += '<path d="M60 196Q100 184 ' + x3 + ' ' + y3 + '" fill="none" stroke="var(--tx)" stroke-width="2"/><path d="M' + x3 + ' ' + y3 + 'Q220 126 264 66" fill="none" stroke="var(--p)" stroke-width="2.5"/>' + T.linea(x3, y3, x, 40, C.d, 0, 2.5);
 h += T.palla(x3, y3, 5, C.s) + T.palla(264, 66, 5, C.ok) + s(inc < 0 ? 62 : 74, 110, 'solido', { g: 13 }) + s(inc < 0 ? 164 : 182, 92, 'liquido', { g: 13 }) + s(216, 170, 'aeriforme', { g: 13 });
 if (tr) h += s(138, 166, 'triplo', { g: 13, c: C.s }) + s(138, 184, tr, { g: 12.5, c: C.s }) + s(272, 82, 'critico', { g: 13, c: C.ok }) + s(330, 50, cr, { a: 'end', g: 12.5, c: C.ok });
 return T.svg(334, 234, un, h);
}

SITO.teoria('chimica', 'b4', {
'd10': { filo: 'Perché una cosa è solida, liquida o gassosa? È una gara fra due forze: il <b>movimento</b>, che sparpaglia, e l’<b>attrazione</b> fra le molecole (quella del blocco 2), che tiene insieme. Temperatura e pressione decidono chi vince. Il resto è leggere bene una mappa, il diagramma di stato, e capire perché la linea dell’acqua è storta dalla parte sbagliata.' },

'd10-1': { domanda: 'Ghiaccio, acqua e vapore sono fatti della stessa molecola. Che cosa cambia davvero?', pezzi: [
 ['h', 'Una gara fra due energie'],
 ['p', 'La molecola è sempre H₂O: dentro non cambia niente. Cambia <b>come stanno insieme</b> le molecole. Ognuna ha due energie in lotta:'],
 ['ul', ['<b>E_c</b>, energia cinetica: si muove, e tende ad andarsene. Cresce con la temperatura.', '<b>E_p</b>, energia potenziale: è attratta dalle vicine, e tende a restare. È negativa, come la profondità di una buca: per uscirne bisogna spendere.']],
 ['f', 'E_t = E_c + E_p', [['|E_p|', 'si confronta il valore assoluto, perché E_p ha il segno meno'], ['E_t', 'energia totale della molecola']]],
 ['fig', figStati(), 'Slide 5–6. Stesse palline, tre equilibri diversi fra movimento e attrazione.'],
 ['tab', ['', 'Le molecole', 'Forma', 'Volume', 'Si comprime'], [['solido', 'vibrano sul posto', 'sua', 'suo', 'no'], ['liquido', 'scivolano', 'del recipiente', 'suo', 'quasi no'], ['gas', 'volano libere', 'del recipiente', 'del recipiente', '<b>sì</b>']]],
 ['p', 'Le proprietà escono da sole, non serve studiarle a memoria. Nel gas c’è quasi solo <b>spazio vuoto</b>: ecco perché puoi schiacciarlo. Nel liquido le molecole si toccano già: spingi e non succede niente. È il motivo per cui i freni funzionano con un liquido, e vanno male se ci finisce dentro una bolla d’aria.'],
 ['h', 'Il collegamento con il blocco 2'],
 ['p', 'La |E_p| è la forza delle interazioni intermolecolari. Più sono forti, più bisogna scaldare per vincerle. A temperatura ambiente:'],
 ['ul', ['CH₄: solo forze di London, deboli. È un <b>gas</b>.', 'H₂O: legami a idrogeno, molto più forti. È un <b>liquido</b>, pur avendo quasi la stessa massa.', 'NaCl: attrazione fra ioni, enorme. È un <b>solido</b>, e fonde a circa 800 °C.']],
 ['idea', 'Punto di fusione e di ebollizione sono un «termometro» delle attrazioni. Alto vuol dire molecole che si tengono strette.'],
 ['es', 'solo ragionamento', 'Una sostanza ha E_c circa uguale a |E_p|. La scaldi molto. Che cosa succede, e a quali proprietà?', [
  '<b>Dove sei.</b> E_c ≈ |E_p|: è un liquido.',
  '<b>Scaldando</b> E_c cresce, l’attrazione resta più o meno quella. A un certo punto E_c ≫ |E_p|.',
  '<b>Conseguenza.</b> Le molecole si staccano: diventa gas. Perde il volume proprio e diventa comprimibile.'],
  'Vaporizza. La forma propria non l’aveva già.'],
 ['err', 'Dire che nel solido le molecole sono ferme. <b>Vibrano</b>; quello che non fanno è cambiare posto.'],
 ['err', 'Dire che per far bollire l’acqua si rompono i legami O–H. Si vincono solo le attrazioni <b>fra</b> molecole. Il vapore è ancora H₂O. Per rompere O–H serve l’elettrolisi.'],
 ['int', 'La slide 3 aggiunge il <b>plasma</b>: a temperature altissime gli atomi perdono elettroni e resta un gas di ioni ed elettroni. È lo stato del Sole e dei fulmini.'],
 ['ricorda', ['Le due energie in gara e chi vince nei tre stati.', 'Per ogni stato: forma, volume, comprimibilità, e il perché.', 'Che cosa c’entrano le interazioni del blocco 2.']],
 ['prova', [
  ['Perché un gas occupa tutto il recipiente?', 'E_c è molto più grande di |E_p|: l’attrazione non riesce a trattenere nessuno, e si sparpagliano.'],
  ['Due liquidi: uno bolle a 35 °C, l’altro a 120 °C. Chi ha attrazioni più forti?', 'Il secondo: serve più energia cinetica per separare le molecole.'],
  ['Comprimere un gas a freddo aiuta a renderlo liquido? Perché?', 'Sì: avvicini le molecole (pesa di più l’attrazione) e abbassi E_c.']]]
] },

'd10-2': { domanda: 'L’acqua bolle, il fornello è al massimo, eppure il termometro resta fermo a 100 °C. Dove va il calore?', pezzi: [
 ['h', 'Fisica o chimica?'],
 ['p', 'Trasformazione <b>fisica</b>: le molecole restano le stesse (ghiaccio che fonde). <b>Chimica</b>: diventano altre (l’acqua che per elettrolisi dà H₂ e O₂). La domanda da farsi è solo: <b>sono ancora le stesse molecole?</b> I passaggi di stato sono tutti fisici.'],
 ['h', 'I sei passaggi'],
 ['tab', ['Verso il gas', 'ΔH > 0', 'Verso il solido', 'ΔH < 0'], [['fusione', 'solido → liquido', 'solidificazione', 'liquido → solido'], ['vaporizzazione', 'liquido → gas', 'condensazione', 'gas → liquido'], ['sublimazione', 'solido → gas', 'brinamento', 'gas → solido']]],
 ['idea', 'Una regola sola: per <b>separare</b> molecole che si attraggono devi pagare, quindi assorbi calore (ΔH > 0). Quando si <b>riuniscono</b> quell’energia torna indietro (ΔH < 0). Andata e ritorno hanno lo stesso numero con il segno opposto.'],
 ['p', 'Il ritorno lo conosci sulla pelle: una scottatura da vapore a 100 °C è molto peggio di una da acqua a 100 °C, perché il vapore condensando ti scarica addosso tutto il calore di vaporizzazione.'],
 ['h', 'Perché la temperatura si ferma'],
 ['p', 'La temperatura misura E_c, il movimento. Durante il passaggio tutto il calore va a <b>staccare</b> le molecole, cioè in E_p, e niente al movimento. Finché c’è ancora liquido, il termometro non sale. Se alzi il fuoco bolle <b>più in fretta</b>, non più caldo.'],
 ['fig', T.grafico({ alt: 'Temperatura di una mole d’acqua in funzione del calore fornito: sale nel ghiaccio, si ferma a zero mentre fonde, sale nel liquido, si ferma a cento per un tratto lunghissimo mentre bolle.', x: [0, 60, 'calore (kJ)'], y: [-30, 145, 'T (°C)'], ty: [[0, '0'], [100, '100']], tx: [[6.8, '7'], [14.3, '14'], [55.1, '55']], curve: [{ f: function (q) { return q < 0.75 ? -20 + q / 0.0376 : q < 6.76 ? 0 : q < 14.29 ? (q - 6.76) / 0.0753 : q < 55.09 ? 100 : 100 + (q - 55.09) / 0.0336; }, c: C.p, a: 56.3 }], testi: [[24, 112, 'bolle: 40,8 kJ', { c: C.s }], [8, -14, 'fonde: 6,0 kJ', { c: C.d }]] }), 'Una mole d’acqua (18 g) da −20 °C, a 1 atm. I tratti piatti sono i passaggi di stato. Calori di fusione e specifici: valori tipici di tabella; 40,8 è nella slide 15 della dispensa 13.'],
 ['p', 'Guarda le lunghezze: far bollire costa quasi <b>sette volte</b> più che fondere. Fondendo le molecole restano vicine, si slegano appena; bollendo si separano del tutto.'],
 ['es', 'con i valori del grafico', 'Quanto calore serve per far evaporare 90 g di acqua già a 100 °C? ΔH di vaporizzazione 40,8 kJ/mol, M = 18,0 g/mol.', [
  '<b>Moli.</b> 90/18,0 = 5,0 mol.',
  '<b>Calore.</b> 5,0 · 40,8 = 204 kJ.'],
  '204 kJ, tutti assorbiti senza che la temperatura si muova di un grado.'],
 ['int', 'Evaporazione ed ebollizione sono tutte e due vaporizzazione. La prima avviene solo in <b>superficie</b>, a qualunque temperatura (i panni che si asciugano). La seconda in tutto il liquido, a una temperatura precisa: lo vedi in d13-4.'],
 ['err', 'Dire «gli do calore, quindi si scalda». Durante un passaggio di stato di una sostanza pura, a pressione costante, T è <b>costante</b>.'],
 ['err', 'Sbagliare il segno di condensazione e solidificazione. Verso il gas assorbi, verso il solido cedi. Sembra strano che congelando si <b>liberi</b> calore, ma è così: per questo il freezer deve portarlo via.'],
 ['ricorda', ['I sei nomi, con il verso.', 'Il segno di ΔH e la ragione.', 'Perché T resta ferma, usando E_c ed E_p.', 'Perché vaporizzare costa più che fondere.']],
 ['prova', [
  ['La brina sul parabrezza: quale passaggio è? Segno di ΔH?', 'Brinamento, da gas a solido. ΔH < 0.'],
  ['ΔH di fusione +6,0 kJ/mol. E di solidificazione?', '−6,0 kJ/mol: stessa strada, verso opposto.'],
  ['Zucchero che si scioglie nel caffè e zucchero che caramella: fisica o chimica?', 'Il primo fisica, le molecole restano uguali. Il secondo chimica: diventano altre.']]]
] },

'd10-3': { domanda: 'Come leggi in un’occhiata se una sostanza è solida, liquida o gassosa a una certa T e P?', pezzi: [
 ['h', 'È una cartina geografica'],
 ['p', 'Sul <b>diagramma di stato</b> in orizzontale c’è T, in verticale P. Le <b>regioni</b> sono i paesi: lì c’è una fase sola. Le <b>linee</b> sono i confini: lì ne convivono due in equilibrio. Prendi il tuo punto (T, P) e guarda in che paese cade.'],
 ['fig', [figFasi('Acqua', -1, '0,01 °C', '374 °C, 218 atm', 'Diagramma di stato dell’acqua, non in scala: punto triplo a 0,01 gradi, punto critico a 374 gradi e 218 atmosfere, linea solido-liquido inclinata a sinistra'), figFasi('CO₂', 1, '−56,7 °C, 5,1 atm', '31 °C, 73 atm', 'Diagramma di stato della CO2, non in scala: punto triplo a meno 56,7 gradi e 5,1 atmosfere, punto critico a 31 gradi e 73 atmosfere, linea solido-liquido inclinata a destra')], 'Slide 8 e 9, <b>non in scala</b>. Il triplo dell’acqua è a 0,00603 atm. Rosa: solido–liquido; azzurro: liquido–aeriforme.'],
 ['h', 'I due punti speciali'],
 ['ul', ['<b>Punto triplo</b>: dove si incontrano i tre confini. Solido, liquido e aeriforme convivono. Succede a una sola T e una sola P.', '<b>Punto critico</b>: dove il confine liquido–aeriforme <b>finisce</b>. Più in là liquido e gas non si distinguono: è il <b>fluido supercritico</b>.']],
 ['p', 'Com’è possibile che un confine finisca? Scaldando un liquido in un recipiente chiuso, il liquido si dilata e diventa meno denso; il vapore sopra diventa sempre più denso. Al punto critico le due densità <b>coincidono</b> e la superficie che li separava sparisce.'],
 ['p', 'Un supercritico ha la densità di un liquido (scioglie bene) e la viscosità di un gas (entra dappertutto). La slide 9 lo usa per il decaffeinato: CO₂ a 90 °C e 160 atm toglie la caffeina dai chicchi, che scende dal 2–3% allo 0,02%. Poi abbassi la pressione, la CO₂ torna gas e se ne va senza lasciare residui.'],
 ['h', 'Come ci si muove'],
 ['ul', ['Scaldare a pressione costante: vai <b>a destra</b>, in orizzontale.', 'Comprimere a temperatura costante: vai <b>in alto</b>, in verticale.', 'Ogni linea che attraversi è un passaggio di stato.']],
 ['idea', 'Guarda dove passa la riga di 1 atm, cioè la vita normale. Nell’acqua passa <b>sopra</b> il triplo: attraversi solido, liquido, gas. Nella CO₂ il triplo è a 5,1 atm, quindi la riga di 1 atm passa <b>sotto</b>: dal solido si va dritti al gas. Per questo il ghiaccio secco sublima, a −78,5 °C, e non bagna.'],
 ['es', 'leggere la mappa', 'Hai CO₂ a 25 °C e 1 atm. La comprimi, sempre a 25 °C, fino a 100 atm. Che cosa succede? E se fossi a 40 °C?', [
  '<b>A 25 °C.</b> È sotto la temperatura critica (31 °C): salendo in verticale incontri la linea azzurra e diventa <b>liquida</b>.',
  '<b>A 40 °C.</b> Sei oltre 31 °C: la linea azzurra non arriva fin lì. Salendo non attraversi niente.',
  '<b>Arrivo.</b> 100 atm è sopra 73 atm: a 40 °C hai un fluido supercritico.'],
  'A 25 °C liquefa, a 40 °C diventa supercritica senza nessun passaggio visibile. È quello che c’è negli estintori: a temperatura ambiente la CO₂ dentro è liquida.'],
 ['err', 'Confondere i due punti. <b>Triplo</b>: tre fasi insieme. <b>Critico</b>: due fasi che diventano una.'],
 ['err', 'Dire che una sostanza liquida a 1 atm ci deve essere per forza. Se il punto triplo è sopra 1 atm, liquida a 1 atm non esiste.'],
 ['err', 'Leggere le distanze sul disegno: questi diagrammi sono quasi sempre schematici. Contano i numeri scritti.'],
 ['ricorda', ['Che cosa sono regioni, linee, punto triplo, punto critico.', 'Come ti muovi scaldando e comprimendo.', 'Perché il ghiaccio secco sublima.', 'Le due proprietà di un fluido supercritico.']],
 ['prova', [
  ['Puoi passare da liquido a gas senza mai vedere una bolla?', 'Sì: giri intorno al punto critico, passando dalla zona supercritica, senza attraversare linee.'],
  ['Acqua a 0,005 atm: scaldando il ghiaccio che succede?', 'Sublima: 0,005 è sotto la pressione del punto triplo (0,00603 atm). È l’idea della liofilizzazione.'],
  ['Che cosa succede esattamente sulla linea azzurra?', 'Liquido e aeriforme convivono in equilibrio.']]]
] },

'd10-4': { domanda: 'Se schiacci il ghiaccio si scioglie. Se schiacci quasi qualsiasi altro solido, no. Perché?', pezzi: [
 ['h', 'La pressione premia chi occupa meno spazio'],
 ['p', 'È Le Châtelier con le fasi: se schiacci, il sistema va verso la fase <b>più compatta</b>. Quasi sempre è il solido. Nell’acqua è il <b>liquido</b>: il ghiaccio galleggia proprio perché è meno denso.'],
 ['p', 'La ragione è il legame a idrogeno. Nel ghiaccio ogni molecola ne fa quattro, tutti ordinati, e viene fuori una struttura piena di buchi. Quando fonde, la struttura crolla un po’ e i buchi si riempiono.'],
 ['h', 'La formula della pendenza'],
 ['f', fr('dP', 'dT') + ' = ' + fr('ΔH_{a→b}', 'T · ΔV_{a→b}'), [['dP/dT', 'la pendenza della linea nel diagramma di stato'], ['ΔH_{a→b}', 'calore molare del passaggio dalla fase a alla fase b'], ['ΔV_{a→b}', 'V_b − V_a, volumi molari: <b>arrivo meno partenza</b>'], ['T', 'in kelvin, sempre positiva']]],
 ['p', 'Quasi sempre basta il <b>segno</b>. T è positiva, quindi decide il rapporto fra ΔH e ΔV.'],
 ['tab', ['Passaggio', 'ΔH', 'ΔV', 'Pendenza'], [['fusione dell’acqua', '+', '<b>−</b>', 'negativa'], ['fusione di quasi tutto il resto', '+', '+', 'positiva'], ['vaporizzazione', '+', '+ (enorme)', 'positiva']]],
 ['fig', [figFasi('Acqua: linea verso sinistra', -1, '', '', 'Diagramma dell’acqua: la linea solido-liquido ha pendenza negativa'), figFasi('Normale: linea verso destra', 1, '', '', 'Diagramma di una sostanza normale: la linea solido-liquido ha pendenza positiva')], 'Guarda la linea rosa. Parti appena a sinistra, nel solido, e sali in verticale: con l’acqua entri nel liquido, con le altre resti nel solido.'],
 ['idea', 'E se fai il conto al contrario, dalla solidificazione? Cambia segno ΔH <b>e</b> cambia segno ΔV. Il rapporto resta uguale. Per forza: la linea è una sola (slide 11 e 12).'],
 ['es', 'quanto conta davvero', 'Stima la pendenza per la fusione del ghiaccio a 273 K. Valori tipici: ΔH = 6010 J/mol; volumi molari 19,6 cm³ (ghiaccio) e 18,0 cm³ (acqua).', [
  '<b>ΔV.</b> 18,0 − 19,6 = −1,6 cm³/mol, cioè −1,6 · 10⁻⁶ m³/mol.',
  '<b>Pendenza.</b> ' + fr('6010', '273 · (−1,6 · 10⁻⁶)') + ' = −1,38 · 10⁷ Pa/K.',
  '<b>In atmosfere.</b> 1,38 · 10⁷/101325 = 136 atm per ogni grado.'],
  'Per abbassare il punto di fusione di <b>un solo grado</b> servono quasi 140 atm. Il segno è interessante, l’effetto è piccolissimo.'],
 ['p', 'Da qui una leggenda da sfatare: il pattinatore <b>non</b> scivola perché scioglie il ghiaccio con il peso. Con qualche decina di atmosfere sotto la lama il punto di fusione scende di qualche decimo di grado. Contano di più lo strato sottile quasi liquido che il ghiaccio ha già in superficie e l’attrito.'],
 ['slide', 'La slide chiama questa formula Clausius–Clapeyron. Di solito così, in forma generale, si chiama <b>di Clapeyron</b>; Clausius–Clapeyron è la versione per il vapore, con il gas ideale dentro (d13-4). All’esame usa il nome della prof.'],
 ['err', 'Fare ΔH in un verso e ΔV nell’altro. Decidi a e b all’inizio e tieni quelli per tutti e due.'],
 ['err', 'Dimenticare i m³: 1 cm³ è 10⁻⁶ m³. E ΔH in joule, non kJ.'],
 ['ricorda', ['Perché l’acqua è diversa, a parole.', 'La formula, con il significato di ΔV.', 'I segni nei tre casi della tabella.', 'Perché invertendo il verso la pendenza non cambia.']],
 ['prova', [
  ['Una sostanza ha il solido più denso del liquido. Aumenti P: il punto di fusione sale o scende?', 'Sale: pendenza positiva. Il solido è la fase compatta, quindi resiste di più.'],
  ['Perché la linea liquido–aeriforme va sempre verso destra?', 'Vaporizzando ΔH > 0 e il volume cresce sempre: più su più dà pendenza positiva.'],
  ['Il ghiaccio galleggia. Che cosa ti dice sulla linea di fusione?', 'Il solido è meno denso, quindi ΔV di fusione < 0 e la pendenza è negativa.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
