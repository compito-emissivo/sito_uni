/* Teoria del Blocco 4 · dispensa 11 (gas ideali), 13 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d11_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figPistone() {
 return [['V = 3 L', 40, 'P = 1 atm'], ['V = 1 L', 104, 'P = 3 atm']].map(function (z, k) {
  var h = '<path d="M30 24V136H130V24" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(31, z[1] - 8, 98, 8, { f: C.mu, r: 0 }) + T.freccia(80, z[1] - 32, 80, z[1] - 10, C.d), i, H = 128 - z[1];
  for (i = 0; i < 9; i++) h += T.palla(47 + (i % 3) * 30 + [0, 6, -4][Math.floor(i / 3)], z[1] + 6 + H * (Math.floor(i / 3) + 0.5 + [0.1, -0.15, 0.05][i % 3]) / 3.2, 4, C.p);
  return T.svg(160, 184, z[0] + ', ' + z[2], h + s(80, 156, z[0], { a: 'middle', b: 1 }) + s(80, 176, z[2], { a: 'middle', b: 1, c: C.d }));
 });
}
function figDalton() {
 return [['solo N₂', 8, 0, '0,49 atm'], ['solo O₂', 0, 2, '0,12 atm'], ['insieme', 8, 2, '0,61 atm']].map(function (z) {
  var h = s(75, 18, z[0], { a: 'middle', b: 1 }) + T.riq(20, 28, 110, 90, { c: C.tx, r: 4 }), i;
  var N = [[36, 44], [70, 52], [108, 46], [46, 76], [92, 78], [36, 104], [70, 98], [112, 102]], O = [[56, 62], [90, 60]];
  for (i = 0; i < z[1]; i++) h += T.palla(N[i][0], N[i][1], 5, C.p);
  for (i = 0; i < z[2]; i++) h += T.palla(O[i][0], O[i][1], 5, C.d);
  return T.svg(150, 146, z[0] + ': ' + z[3], h + s(75, 138, z[3], { a: 'middle', b: 1, c: C.s }));
 });
}

SITO.teoria('chimica', 'b4', {
'd11': { filo: 'I gas sono la cosa più facile della chimica: le molecole stanno così lontane che <b>non importa di che gas si tratta</b>. Una sola formula, PV = nRT, vale per tutti. Le leggi con i nomi (Boyle, Charles, Gay-Lussac, Avogadro, Dalton) sono la stessa formula con qualcosa tenuto fermo. All’esame si sbaglia quasi solo sulle unità di misura.' },

'd11-1': { domanda: 'Come fai a sapere quante molecole ci sono in un pallone senza aprirlo né pesarlo?', pezzi: [
 ['h', 'Quattro numeri legati da una formula'],
 ['p', 'Un gas lo descrivi con quattro numeri: quanto preme (P), quanto spazio ha (V), quanto è caldo (T), quanto ce n’è (n). Non sono liberi: se ne conosci tre, il quarto è deciso.'],
 ['f', 'P · V = n · R · T', [['P', 'pressione'], ['V', 'volume <b>del recipiente</b>, non delle molecole'], ['n', 'moli di gas'], ['R', 'costante dei gas: il suo numero dipende dalle unità'], ['T', 'temperatura in <b>kelvin</b>']]],
 ['p', 'Leggila come un discorso: la pressione sono gli urti sulle pareti. Più molecole (n), più urti. Più calde (T), urti più forti. Più spazio (V), urti più rari.'],
 ['h', 'Il modello: che cosa vuol dire «ideale»'],
 ['ul', ['Le molecole sono <b>puntini</b>: il loro volume è trascurabile.', '<b>Non si attraggono</b> e non si respingono.', 'Gli urti sono <b>elastici</b>: non si perde energia.', 'Fra un urto e l’altro vanno <b>dritte</b>.']],
 ['p', 'Nessun gas è davvero così, ma tutti ci somigliano a <b>bassa pressione e alta temperatura</b>, cioè quando sono lontani dal diventare liquidi. Lì le molecole sono distanti e veloci, quindi grandezza e attrazioni contano poco.'],
 ['h', 'Le unità: qui si perdono i punti'],
 ['tab', ['Se usi', 'P in', 'V in', 'R'], [['litri e atmosfere', 'atm', 'L', '0,082 L·atm/(mol·K)'], ['Sistema Internazionale', 'Pa', 'm³', '8,31 J/(mol·K)']]],
 ['ul', ['1 atm vale 760 mmHg (chiamati anche Torr), oppure 101325 Pa', 'da °C a K: <b>+ 273,15</b>', 'da mL a L: diviso 1000', 'da grammi a moli: diviso M']],
 ['idea', 'Prima di toccare la calcolatrice riscrivi <b>tutti</b> i dati in atm, L, mol, K. Trenta secondi, e sparisce il 90% degli errori.'],
 ['es', 'conversioni complete', 'Quanti grammi di O₂ (M = 32,0 g/mol) ci sono in 500 mL a 27 °C e 570 mmHg?', [
  '<b>Converto.</b> V = 0,500 L; T = 27 + 273,15 = 300,15 K; P = 570/760 = 0,750 atm.',
  '<b>Isolo n.</b> n = PV/(RT).',
  '<b>Numeri.</b> ' + fr('0,750 · 0,500', '0,082 · 300,15') + ' = 0,0152 mol.',
  '<b>Grammi.</b> 0,0152 · 32,0 = 0,49 g.'],
  '0,49 g. È la risposta alla domanda iniziale: misurando P, V e T hai contato le molecole.'],
 ['fig', T.grafico({ alt: 'Pressione in funzione delle moli, in 10 litri: due rette dall’origine, a 300 kelvin e a 600 kelvin, la seconda con pendenza doppia.', x: [0, 1, 'n (mol)'], y: [0, 5.4, 'P (atm)'], tx: [[0.5, '0,5'], [1, '1']], ty: [[2.46, '2,5'], [4.92, '4,9']], curve: [{ f: function (n) { return 2.46 * n; }, c: C.p }, { f: function (n) { return 4.92 * n; }, c: C.d }], testi: [[0.6, 1.0, '300 K', { c: C.p }], [0.42, 3.4, '600 K', { c: C.d }]] }), 'In un recipiente da 10 L. Raddoppi le moli o raddoppi i kelvin: la pressione raddoppia in tutti e due i casi.'],
 ['h', 'Se c’è di mezzo una reazione'],
 ['p', 'Non cambia niente rispetto al blocco 3: la stechiometria si fa <b>in moli</b>. PV = nRT serve solo a entrare (da volume a moli) o a uscire (da moli a volume).'],
 ['es', 'gas che si forma', 'Scaldi 10,0 g di CaCO₃ (M = 100,1 g/mol), che diventa CaO + CO₂. Quanti litri di CO₂ ottieni a 25 °C e 1,00 atm?', [
  '<b>Moli di solido.</b> 10,0/100,1 = 0,0999 mol.',
  '<b>Rapporto 1 a 1.</b> 0,0999 mol di CO₂.',
  '<b>Volume.</b> ' + fr('0,0999 · 0,082 · 298,15', '1,00') + ' = 2,44 L.'],
  '2,44 L. PV = nRT si usa sulla CO₂, mai sul solido.'],
 ['err', 'Mettere i °C. A 27 °C con 27 al posto di 300 il risultato è sbagliato di <b>undici volte</b>.'],
 ['err', 'Mescolare: P in mmHg con R = 0,082, o V in mL. R decide le unità di tutti gli altri.'],
 ['ricorda', ['La formula, leggendola a parole.', 'Le quattro ipotesi e quando valgono.', 'I due valori di R con le loro unità.', 'Le quattro conversioni.']],
 ['prova', [
  ['Il volume in PV = nRT è quello delle molecole?', 'No, è quello del recipiente. Le molecole le consideri puntini.'],
  ['1520 mmHg in atm?', '1520/760 = 2,00 atm.'],
  ['A parità di tutto, He e CO₂ danno pressioni diverse?', 'No: conta quante moli, non quali.']]]
] },

'd11-2': { domanda: 'Le gomme dell’auto segnano di più dopo un viaggio. È entrata aria?', pezzi: [
 ['h', 'Tieni ferme due cose, guarda le altre due'],
 ['p', 'Non è entrato niente: il gas si è scaldato in un volume quasi fisso, e la pressione è salita. È una delle tre «leggi semplici». Non sono formule nuove: sono PV = nRT con qualcosa di <b>costante</b>, scritta prima e dopo.'],
 ['tab', ['Nome', 'Fermo', 'Legge', 'Si legge'], [['isoterma (Boyle)', 'T, n', 'P_1V_1 = P_2V_2', 'schiaccio, la pressione sale'], ['isobara (Charles)', 'P, n', 'V_1/T_1 = V_2/T_2', 'scaldo, si gonfia'], ['isocora (Gay-Lussac)', 'V, n', 'P_1/T_1 = P_2/T_2', 'scaldo, la pressione sale']]],
 ['p', 'Per ricordare i nomi: iso<b>terma</b>, stessa temperatura; iso<b>bara</b>, stessa pressione (come il <b>bar</b>ometro); iso<b>cora</b>, stesso spazio (chóra in greco è lo spazio).'],
 ['h', 'Come capisci quale usare'],
 ['ul', ['«Recipiente <b>rigido</b>», «bombola»: V fermo, isocora.', '«<b>Pistone</b> libero», «palloncino», «pressione atmosferica»: P ferma, isobara.', '«A temperatura costante», «lentamente»: isoterma.']],
 ['fig', figPistone(), 'Isoterma: stesse molecole in un terzo dello spazio. Sbattono sulle pareti il triplo delle volte.'],
 ['fig', [T.grafico({ titolo: 'Isoterme', alt: 'Due iperboli nel piano pressione volume; quella a temperatura più alta sta più in alto.', x: [0, 6, 'V'], y: [0, 6, 'P'], curve: [{ f: function (v) { return 3 / v; }, c: C.p, da: 0.52, a: 5.9 }, { f: function (v) { return 6 / v; }, c: C.d, da: 1.03, a: 5.9 }], testi: [[0.75, 0.6, 'fredda', { c: C.p }], [2.3, 3.4, 'calda', { c: C.d }]] }), T.grafico({ titolo: 'Isobara', alt: 'Volume in funzione della temperatura in gradi: retta che prolungata arriva a zero a meno 273.', x: [-273, 300, 'T (°C)'], y: [0, 2.4, 'V'], tx: [[-273, '−273'], [0, '0'], [273, '273']], curve: [{ f: function (t) { return (t + 273) / 273; }, c: C.p, da: -150 }, { f: function (t) { return (t + 273) / 273; }, c: C.p, a: -150, tr: 1 }], punti: [[0, 1, C.s], [273, 2, C.s]], testi: [[-120, 1.5, 'da 0 a 273 °C', {}], [-120, 1.25, 'V raddoppia', {}]] })], 'A sinistra due iperboli: più caldo, più in alto. A destra la retta punta a −273 °C: è lo <b>zero assoluto</b>, ed è lì che parte la scala kelvin.'],
 ['idea', 'Ecco perché servono i kelvin: la proporzione vale solo se lo zero è lo zero <b>vero</b>. Da 10 a 20 °C la temperatura non raddoppia: passa da 283 a 293 K, cioè sale del 3,5%.'],
 ['es', 'isocora', 'Una bombola a 20 °C segna 5,0 atm. Finisce al sole e arriva a 80 °C. Pressione?', [
  '<b>Che cosa è fermo.</b> La bombola è rigida: V e n.',
  '<b>Kelvin.</b> 293,15 K e 353,15 K.',
  '<b>Conto.</b> 5,0 · ' + fr('353,15', '293,15') + ' = 6,0 atm.'],
  '6,0 atm. Con i °C sarebbe venuto 20 atm: assurdo.'],
 ['es', 'isobara', 'Un palloncino da 2,0 L a 27 °C viene scaldato a 127 °C, pressione costante. Volume?', [
  '<b>Kelvin.</b> 300,15 K e 400,15 K.',
  '<b>Conto.</b> 2,0 · ' + fr('400,15', '300,15') + ' = 2,7 L.'],
  '2,7 L.'],
 ['es', 'isoterma', '3,0 L di gas a 1,0 atm compressi a 0,50 L, T costante.', [
  '<b>Boyle.</b> P_2 = ' + fr('1,0 · 3,0', '0,50') + ' = 6,0 atm.'],
  '6,0 atm: volume sei volte minore, pressione sei volte maggiore.'],
 ['p', 'E se cambia tutto tranne le moli? Stesso trucco, con tutti e tre: ' + fr('P_1V_1', 'T_1') + ' = ' + fr('P_2V_2', 'T_2') + '. Le altre tre sono questa con un pezzo semplificato.'],
 ['int', 'Se cambiano anche le moli (apri il rubinetto) nessuna di queste vale. Torna a PV = nRT e scrivila due volte.'],
 ['err', 'Usare i °C in una proporzione. È l’errore numero uno di tutto il blocco.'],
 ['err', 'Invertire il rapporto. Controllo in due secondi: scaldando a V fisso P deve <b>salire</b>, quindi la frazione deve essere più grande di 1.'],
 ['ricorda', ['Le tre leggi, partendo da PV = nRT.', 'Le parole del testo che ti dicono quale usare.', 'La forma dei grafici.', 'Perché i kelvin.']],
 ['prova', [
  ['Raddoppi T (in K) e raddoppi V. Che fa P?', 'Resta uguale: P è proporzionale a T/V.'],
  ['Gas a 0 °C. A che temperatura raddoppia il volume, a P costante?', 'A 546 K, cioè 273 °C. Non a 0 °C per due.'],
  ['Uno spray buttato nel fuoco: che legge è, e perché esplode?', 'Isocora: V fisso, T sale, P sale finché il metallo cede.']]]
] },

'd11-3': { domanda: 'Una mole di elio e una di CO₂ occupano lo stesso spazio, anche se la CO₂ pesa undici volte tanto. Come può essere?', pezzi: [
 ['h', 'Lo spazio è quasi tutto vuoto'],
 ['p', 'In un gas a condizioni normali le molecole occupano circa un millesimo del volume. Il resto è vuoto. Quindi la grandezza della molecola non conta: conta <b>quante</b> ce ne sono, perché sono i loro urti a tenere «gonfio» il recipiente.'],
 ['p', 'È la <b>legge di Avogadro</b>: volumi uguali di gas, a pari T e P, contengono lo stesso numero di molecole. Da PV = nRT è immediato: n = PV/(RT), e il tipo di gas non compare da nessuna parte.'],
 ['h', 'Il volume molare'],
 ['es', 'la verifica chiesta dalla slide 10', 'Quanto occupa 1 mol di gas a 0 °C e 1 atm? E a 25 °C?', [
  '<b>A 0 °C.</b> ' + fr('1 · 0,0821 · 273,15', '1') + ' = 22,4 L.',
  '<b>A 25 °C.</b> ' + fr('1 · 0,0821 · 298,15', '1') + ' = 24,5 L.'],
  '22,4 L vale <b>solo</b> a 0 °C e 1 atm, le «condizioni normali».'],
 ['fig', T.grafico({ alt: 'Volume di una mole a 1 atmosfera in funzione della temperatura: 22,4 litri a zero gradi, 24,5 a venticinque, 30,6 a cento.', x: [-20, 110, 'T (°C)'], y: [18, 32, 'V (L)'], tx: [[0, '0'], [25, '25'], [100, '100']], ty: [[22.4, '22,4'], [24.5, '24,5'], [30.6, '30,6']], curve: [{ f: function (t) { return 0.0821 * (t + 273.15); }, c: C.p }], punti: [[0, 22.43, C.s], [25, 24.48, C.s], [100, 30.63, C.s]], testi: [[4, 20.6, 'condizioni normali', { c: C.s }]] }), 'Il volume di una mole a 1 atm. L’asse verticale parte da 18 L.'],
 ['idea', 'Se il testo dice «a condizioni normali» puoi usare 22,4 come scorciatoia: moli = litri/22,4. In tutti gli altri casi PV = nRT.'],
 ['h', 'Pesare un gas: massa molare e densità'],
 ['passi', 'Dalla legge dei gas alla massa molare (slide 11)', [
  ['n = ' + fr('w', 'M'), 'w è la massa in grammi, come la chiama la prof'],
  ['P · V = ' + fr('w', 'M') + ' · R · T', 'la metto al posto di n'],
  ['M = ' + fr('w · R · T', 'P · V'), 'ricavo M: serve a riconoscere un gas sconosciuto']]],
 ['f', 'ρ = ' + fr('w', 'V') + ' = ' + fr('P · M', 'R · T'), [['ρ', 'densità, in g/L'], ['M', 'massa molare in g/mol: più è pesante, più è denso'], ['T', 'più è caldo, <b>meno</b> è denso: la mongolfiera']]],
 ['p', 'Il rapporto fra le densità di due gas nelle stesse condizioni è il rapporto fra le masse molari: ρ_A/ρ_B = M_A/M_B. R, T e P si semplificano.'],
 ['es', 'riconoscere un gas', '1,25 g di un gas occupano 1,00 L a 0 °C e 1,00 atm. Che massa molare ha?', [
  '<b>Formula.</b> M = ' + fr('1,25 · 0,0821 · 273,15', '1,00 · 1,00') + ' = 28,0 g/mol.'],
  '28,0 g/mol: può essere N₂, ma anche CO (28,0). La massa molare da sola non basta a distinguerli.'],
 ['es', 'densità', 'Densità di CO₂ (M = 44,0 g/mol) a 25 °C e 1,00 atm. E dell’aria (M media 29,0 g/mol)?', [
  '<b>CO₂.</b> ' + fr('1,00 · 44,0', '0,0821 · 298,15') + ' = 1,80 g/L.',
  '<b>Aria.</b> ' + fr('1,00 · 29,0', '0,0821 · 298,15') + ' = 1,18 g/L.'],
  'La CO₂ è una volta e mezza più pesante: per questo ristagna in basso, nelle cantine e nei tini.'],
 ['err', 'Usare 22,4 L/mol a 25 °C. L’errore è del 9%: abbastanza da farti scegliere la risposta sbagliata, e di solito c’è fra le opzioni.'],
 ['err', 'Usare 22,4 per un liquido o un solido. Una mole di acqua liquida occupa 18 <b>mL</b>.'],
 ['err', 'Confondere densità e moli per litro. A pari T e P le <b>moli</b> per litro sono uguali per tutti; i <b>grammi</b> per litro no.'],
 ['ricorda', ['La legge di Avogadro e perché è vera.', 'Quando vale 22,4 L/mol.', 'La formula di M da massa, P, V e T.', 'Da che cosa dipende la densità di un gas.']],
 ['prova', [
  ['11,2 L di qualunque gas a condizioni normali: quante moli?', '11,2/22,4 = 0,500 mol.'],
  ['Quale vola: un palloncino di CH₄ (16) o di C₃H₈ (44)?', 'Il metano: è più leggero dell’aria (29). Il propano va in basso, per questo le bombole di GPL non si tengono in cantina.'],
  ['Raddoppi P a T costante. La densità?', 'Raddoppia.']]]
] },

'd11-4': { domanda: 'Nell’aria ci sono azoto e ossigeno insieme. Quanta della pressione che senti è «colpa» dell’ossigeno?', pezzi: [
 ['h', 'Ognuno per conto suo'],
 ['p', 'In un gas ideale le molecole si ignorano. L’ossigeno sbatte sulle pareti come se l’azoto non ci fosse, e viceversa. Quindi le pressioni si <b>sommano</b>.'],
 ['p', 'La <b>pressione parziale</b> di un gas è quella che avrebbe se fosse <b>da solo</b> nello stesso recipiente, alla stessa temperatura. È la <b>legge di Dalton</b>.'],
 ['f', 'P = P_A + P_B + P_C + …', [['P', 'pressione totale'], ['P_A', 'pressione parziale: n_A · RT/V_{tot}']]],
 ['fig', figDalton(), 'Stesso volume (10 L) e stessa temperatura (25 °C). 0,200 mol di N₂, 0,050 mol di O₂. Le pressioni si sommano, il volume no.'],
 ['h', 'La scorciatoia con la frazione molare'],
 ['passi', 'Perché R, T e V spariscono (slide 12)', [
  ['P_j = n_j · ' + fr('RT', 'V'), 'il gas j da solo'],
  ['P = n_{tot} · ' + fr('RT', 'V'), 'tutti insieme'],
  [fr('P_j', 'P') + ' = ' + fr('n_j', 'n_{tot}') + ' = y_j', 'divido: resta il rapporto fra le moli']]],
 ['f', 'P_j = y_j · P', [['y_j', 'frazione molare: moli di j su moli totali, un numero fra 0 e 1'], ['P', 'pressione totale']]],
 ['idea', 'La pressione parziale è una <b>fetta</b> della totale, grande quanto la sua percentuale in moli. L’aria è circa il 21% di O₂ in moli: a 1 atm l’ossigeno contribuisce con 0,21 atm.'],
 ['es', 'da moli a pressioni', '10,0 L a 25 °C con 0,200 mol di N₂ e 0,050 mol di O₂. Pressione totale e parziali?', [
  '<b>Moli totali.</b> 0,200 + 0,050 = 0,250 mol.',
  '<b>Totale.</b> ' + fr('0,250 · 0,0821 · 298,15', '10,0') + ' = 0,612 atm.',
  '<b>Frazione di O₂.</b> 0,050/0,250 = 0,20.',
  '<b>Parziali.</b> O₂: 0,20 · 0,612 = 0,122 atm. N₂: 0,80 · 0,612 = 0,490 atm.',
  '<b>Controllo.</b> 0,122 + 0,490 = 0,612.'],
  'Totale 0,612 atm; O₂ 0,122; N₂ 0,490.'],
 ['es', 'il tranello dei grammi', 'Una miscela ha 4,0 g di He (M = 4,0) e 32 g di O₂ (M = 32), a 2,0 atm totali. Pressioni parziali?', [
  '<b>In moli.</b> He: 4,0/4,0 = 1,0 mol. O₂: 32/32 = 1,0 mol.',
  '<b>Frazioni.</b> 1,0/2,0 = 0,50 ciascuno.',
  '<b>Parziali.</b> 0,50 · 2,0 = 1,0 atm ciascuno.'],
  '1,0 atm e 1,0 atm. In grammi l’ossigeno è otto volte di più, ma sulle pareti contano le <b>teste</b>, non il peso.'],
 ['p', 'Un problema tipico: due bombole collegate da un rubinetto. Apri, e ogni gas si espande in <b>tutto</b> il volume. Fai Boyle separato per ognuno, poi somma.'],
 ['es', 'due bombole, T costante', '2,0 L di N₂ a 3,0 atm collegati a 4,0 L di O₂ a 1,5 atm. Pressione finale?', [
  '<b>N₂</b> passa da 2,0 a 6,0 L: ' + fr('3,0 · 2,0', '6,0') + ' = 1,0 atm.',
  '<b>O₂</b> passa da 4,0 a 6,0 L: ' + fr('1,5 · 4,0', '6,0') + ' = 1,0 atm.',
  '<b>Totale.</b> 1,0 + 1,0 = 2,0 atm.'],
  '2,0 atm.'],
 ['int', 'La pressione parziale è quella che conta anche per respirare. In cima all’Everest l’ossigeno è sempre il 21%, ma la pressione totale è circa un terzo: quella parziale scende a circa 0,07 atm. Non manca la percentuale, manca la pressione.'],
 ['err', 'Fare le frazioni con i <b>grammi</b>. Prima converti in moli.'],
 ['err', 'Dare a ogni gas un «suo» pezzo di volume. Ogni gas occupa <b>tutto</b> il recipiente; quello che si divide è la pressione.'],
 ['err', 'Pensare che aggiungendo un terzo gas (V e T fissi) le parziali degli altri cambino. Cambia la totale e cambiano le frazioni, ma n_jRT/V è identico a prima. Torna utile in d17-3.'],
 ['ricorda', ['Che cos’è la pressione parziale, a parole.', 'La somma e la formula con y_j.', 'Perché si usano le moli e non i grammi.', 'Come si trattano due bombole collegate.']],
 ['prova', [
  ['y di un gas è 0,30 e la pressione totale 5,0 atm. Parziale?', '0,30 · 5,0 = 1,5 atm.'],
  ['Quanto fa la somma di tutte le frazioni molari?', '1. Se non viene 1 c’è un errore.'],
  ['Aggiungi argon a volume costante: la pressione parziale di O₂?', 'Uguale a prima: dipende solo dalle sue moli.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
