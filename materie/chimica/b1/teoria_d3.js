/* Teoria del Blocco 1 · dispensa 3 (proprietà periodiche), 16 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d3_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

/* mezza tavola a palline, raggi della slide 5 in Å */
function figRaggi() {
 var R = [[['Li', 1.52], ['Be', 1.12], ['B', 0.85], ['C', 0.77], ['N', 0.75], ['O', 0.73], ['F', 0.72]], [['Na', 1.86], ['Mg', 1.60], ['Al', 1.43], ['Si', 1.18], ['P', 1.10], ['S', 1.03], ['Cl', 1.00]]], h = '';
 R.forEach(function (r, i) { r.forEach(function (e, k) { var x = 32 + k * 46, y = 58 + i * 82; h += T.palla(x, y, e[1] * 12, k === 0 ? C.s : C.p, '', 0.6) + s(x, y + 5, e[0], { a: 'middle', b: 1 }) + s(x, y + 40, String(e[1].toFixed(2)).replace('.', ','), { a: 'middle', g: 12.5 }); }); });
 return T.svg(340, 206, 'Raggi atomici in ångström di Li, Be, B, C, N, O, F e sotto Na, Mg, Al, Si, P, S, Cl: calano verso destra e crescono scendendo', h + T.freccia(120, 18, 220, 18, C.d) + s(112, 23, 'cala', { a: 'end', g: 13, c: C.d }) + s(228, 23, '(Å)', { g: 13 }));
}
function figIso() {
 var E = [['O²⁻', 1.26, '8'], ['F⁻', 1.19, '9'], ['Na⁺', 1.16, '11'], ['Mg²⁺', 0.85, '12'], ['Al³⁺', 0.68, '13']], h = s(168, 20, 'tutti con 10 elettroni', { a: 'middle', b: 1 });
 E.forEach(function (e, i) { var x = 38 + i * 65; h += T.palla(x, 66, e[1] * 22, i < 2 ? C.d : C.p, '', 0.55) + s(x, 71, e[0], { a: 'middle', b: 1, g: 13 }) + s(x, 118, e[2] + ' p', { a: 'middle' }) + s(x, 138, e[1].toFixed(2).replace('.', ',') + ' Å', { a: 'middle', g: 12.5 }); });
 return T.svg(336, 150, 'Ioni con 10 elettroni: O2- 1,26; F- 1,19; Na+ 1,16; Mg2+ 0,85; Al3+ 0,68 ångström; più protoni, più piccolo', h);
}
function figI1() {
 var V = [['Li', 5.39], ['Be', 9.32], ['B', 8.30], ['C', 11.26], ['N', 14.53], ['O', 13.62], ['F', 17.42], ['Ne', 21.56], ['Na', 5.14], ['Mg', 7.65], ['Al', 5.99], ['Si', 8.15], ['P', 10.49], ['S', 10.36], ['Cl', 12.97], ['Ar', 15.76]], h = s(8, 16, 'I_1 (eV)', { c: C.mu, g: 13 }), X = function (i) { return 18 + i * 20.2; }, Y = function (v) { return 196 - v * 7.6; }, d = '';
 V.forEach(function (e, i) { if (i) h += T.linea(X(i - 1), Y(V[i - 1][1]), X(i), Y(e[1]), C.p); });
 V.forEach(function (e, i) { var ecc = i === 2 || i === 5 || i === 10 || i === 13; d += T.palla(X(i), Y(e[1]), 4.5, ecc ? C.d : C.p) + s(X(i), ecc || i === 0 || i === 8 ? Y(e[1]) + 20 : Y(e[1]) - 9, e[0], { a: 'middle', g: 12.5, c: ecc ? C.d : C.tx, b: ecc }); });
 return T.svg(340, 210, 'Prima ionizzazione da Li ad Ar: sale lungo ogni periodo, crolla passando da Ne a Na, con piccole cadute a B, O, Al, S', h + d);
}
function figFrecce() {
 var h = T.riq(74, 50, 190, 104, { c: C.mu, r: 6 }) + s(169, 98, 'tavola', { a: 'middle' }) + s(169, 118, 'periodica', { a: 'middle' });
 h += T.freccia(74, 34, 264, 34, C.p) + s(169, 22, 'I_1, AE, EN crescono', { a: 'middle', c: C.p, b: 1 }) + T.freccia(280, 154, 280, 50, C.p) + s(290, 98, 'I_1', { c: C.p }) + s(290, 118, 'EN', { c: C.p });
 h += T.freccia(264, 172, 74, 172, C.d) + s(169, 194, 'raggio, carattere metallico', { a: 'middle', c: C.d, b: 1 }) + T.freccia(58, 50, 58, 154, C.d) + s(8, 98, 'raggio', { c: C.d, g: 13 }) + s(8, 116, 'metal.', { c: C.d, g: 13 });
 return T.svg(336, 208, 'Verso destra e verso l’alto crescono ionizzazione ed elettronegatività; verso sinistra e verso il basso crescono raggio e carattere metallico', h);
}

SITO.teoria('chimica', 'b1', {
'd3': { filo: 'Quattro proprietà che sembrano quattro elenchi da imparare. In realtà sono la <b>stessa domanda</b> fatta in quattro modi: quanto forte il nucleo tiene i suoi elettroni esterni? Dipende da due cose sole: <b>quanta carica sentono</b> e <b>quanto sono lontani</b>.' },

'd3-1': { domanda: 'Bastano due ingredienti per prevedere mezza tavola periodica?', pezzi: [
 ['h', 'Una calamita e la sua distanza'],
 ['p', 'Tieni un chiodo vicino a una calamita. Quanto è attratto dipende da due cose: quanto è <b>forte</b> la calamita e quanto è <b>lontano</b> il chiodo. L’elettrone più esterno è il chiodo, il nucleo è la calamita.'],
 ['f', 'attrazione ∝ ' + fr('Z_{eff}', 'r²'), [['Z_{eff}', 'la carica che l’elettrone sente, tolto lo schermo (dispensa 2b)'], ['r', 'quanto è lontano: cresce con n']]],
 ['h', 'Verso destra: vince la carica'],
 ['p', 'Da Li a F aggiungi protoni nel nucleo ed elettroni nello <b>stesso</b> guscio. I compagni di guscio si schermano poco a vicenda, quindi ogni elettrone sente sempre più carica. Il guscio è lo stesso, la calamita è più forte.'],
 ['es', 'il conto grezzo', 'Se lo schermo lo facessero solo gli elettroni <b>interni</b>, quanta carica sentirebbe l’elettrone esterno di Li, C, F?', [
  '<b>Li.</b> 3 − 2 = 1.', '<b>C.</b> 6 − 2 = 4.', '<b>F.</b> 9 − 2 = 7.'],
  '1, 4, 7. I valori veri sono diversi, perché anche i compagni schermano un po’, ma l’andamento è quello.'],
 ['h', 'Verso il basso: vince la distanza'],
 ['p', 'Da Li a Cs i protoni aumentano, ma quasi tutti sono coperti dai gusci pieni in mezzo. Quello che cambia davvero è n: l’elettrone è sempre più <b>lontano</b>. La calamita sembra la stessa, il chiodo si allontana.'],
 ['fig', figFrecce(), 'Tutta la dispensa in un disegno. L’affinità elettronica verso l’alto è meno regolare: ne parliamo a d3-4.'],
 ['idea', 'Il conflitto è finto. A destra cambia Z<sub>eff</sub> e la distanza quasi no; in basso cambia la distanza e Z<sub>eff</sub> quasi no. Quindi chiediti sempre: <b>mi muovo in riga o in colonna?</b>'],
 ['p', 'Se l’attrazione è forte: l’atomo è <b>piccolo</b>, strappare un elettrone <b>costa</b>, aggiungerne uno <b>conviene</b>, e in un legame li <b>tira</b> verso di sé. Quattro conseguenze, una causa.'],
 ['err', 'Spiegare la riga con «più protoni». In colonna i protoni aumentano ancora di più, ma l’effetto è opposto. La parola giusta è <b>carica efficace</b>.'],
 ['err', 'Rispondere «perché sta più a destra». È la posizione, non la causa. All’esame serve la causa.'],
 ['ricorda', ['I due ingredienti.', 'Quale comanda in riga e quale in colonna, e perché.', 'Le quattro conseguenze di un’attrazione forte.']],
 ['prova', [
  ['Perché i compagni di guscio schermano poco?', 'Stanno alla stessa distanza dal nucleo, non fra te e il nucleo.'],
  ['K ha 19 protoni, Li ne ha 3. Chi tiene più stretto l’elettrone esterno?', 'Li: quello di K è 4s, lontano e coperto da 18 elettroni.']]]
] },

'd3-2': { domanda: 'L’argon ha più elettroni del sodio. Perché è più piccolo?', pezzi: [
 ['h', 'Come si misura una nuvola'],
 ['p', 'Un atomo non ha un bordo. Allora si prendono due atomi uguali <b>legati</b>, si misura la distanza fra i nuclei e si divide per due: è il <b>raggio atomico</b> della slide 4.'],
 ['es', 'dal legame al raggio', 'In Cl₂ i due nuclei distano 2,00 Å.', ['<b>Metà.</b> 2,00/2 = 1,00 Å.'], '1,00 Å, il valore della slide 5.'],
 ['fig', figRaggi(), 'Disegnati in scala. Gli alcalini (gialli) sono i giganti di ogni riga.'],
 ['ul', ['<b>In riga cala</b>: stessa distanza media, carica efficace che cresce, nuvola strizzata.', '<b>In colonna cresce</b>: ogni riga è un guscio in più.']],
 ['p', 'Ecco la risposta: aggiungere elettroni nello stesso guscio non gonfia l’atomo, perché ogni volta aggiungi anche un protone. A gonfiarlo è aprire un guscio <b>nuovo</b>, come passando da Ne (0,71) a Na (1,86).'],
 ['h', 'Gli ioni'],
 ['ul', ['<b>Catione: più piccolo.</b> Spesso perde tutto il guscio esterno, e quelli rimasti si respingono meno. Na 1,86 → Na⁺ 1,16.', '<b>Anione: più grande.</b> Stesso nucleo, un elettrone in più che spinge. Cl 1,00 → Cl⁻ 1,67.']],
 ['idea', 'Anione: un divano da tre con quattro persone, si allarga. Catione: qualcuno si alza, gli altri si stringono.'],
 ['h', 'La serie isoelettronica'],
 ['p', 'È la domanda preferita, perché toglie di mezzo ogni dubbio. Gli elettroni sono uguali, quindi la repulsione è la stessa: cambia <b>solo il nucleo</b>. Più protoni, più stretto.'],
 ['fig', figIso(), 'Da O²⁻ ad Al³⁺ il raggio quasi si dimezza, con gli stessi 10 elettroni.'],
 ['es', 'mettere in ordine', 'Dal più piccolo al più grande: K⁺, S²⁻, Cl⁻.', [
  '<b>Elettroni.</b> K⁺: 19 − 1 = 18. S²⁻: 16 + 2 = 18. Cl⁻: 17 + 1 = 18. Isoelettronici.',
  '<b>Protoni.</b> K 19, Cl 17, S 16. Più protoni, più piccolo.'],
  'K⁺ (1,52) < Cl⁻ (1,67) < S²⁻ (1,70).'],
 ['p', 'Per gli ioni di uno <b>stesso</b> elemento: più la carica è positiva, più è piccolo. Fe³⁺ < Fe²⁺ < Fe.'],
 ['err', 'Dire che nella serie isoelettronica vince chi ha più elettroni. Ne hanno tutti lo stesso numero: guarda i protoni.'],
 ['err', 'Confrontare un catione e un anione «a occhio» dalla tavola. Prima conta gli elettroni.'],
 ['ricorda', ['Come si definisce il raggio atomico.', 'Perché in riga cala anche se gli elettroni aumentano.', 'Catione e anione rispetto all’atomo neutro.', 'La regola degli isoelettronici.']],
 ['prova', [
  ['Il più grande fra Na, Mg, K?', 'K: un guscio in più di Na, che batte Mg.'],
  ['Ca²⁺ o K⁺?', 'K⁺ è più grande: 18 elettroni tutti e due, ma Ca ha un protone in più.'],
  ['N³⁻ 1,71 Å e F⁻ 1,19 Å. Perché tanta differenza?', 'Dieci elettroni tutti e due; 7 protoni contro 9.']]]
] },

'd3-3': { domanda: 'Al sodio si toglie un elettrone con 5 eV. Per il secondo ne servono 47. Che cosa è successo?', pezzi: [
 ['h', 'Il prezzo per strappare un elettrone'],
 ['f', 'X(g) + I_1 → X⁺(g) + e⁻', [['I_1', 'energia da <b>fornire</b> per il primo elettrone: sempre positiva'], ['(g)', 'atomo isolato, gassoso: nessun vicino che aiuti'], ['I_2', 'per il secondo, da X⁺. Sempre maggiore di I₁']]],
 ['p', 'Perché I₂ > I₁ sempre? Il secondo elettrone lo strappi da uno ione già <b>positivo</b>, dove ne sono rimasti meno a respingersi. È tenuto più stretto.'],
 ['fig', figI1(), 'Da Li ad Ar. Sale lungo la riga, <b>crolla</b> quando si apre un guscio nuovo. In rosa le quattro eccezioni.'],
 ['ul', ['<b>In riga cresce</b>: carica efficace maggiore, elettrone più vicino.', '<b>In colonna cala</b>: elettrone più lontano.', 'Massimi i <b>gas nobili</b>, minimi gli <b>alcalini</b>: a questi basta la luce (l’effetto fotoelettrico della dispensa 2).']],
 ['h', 'Le due eccezioni, che cadono sempre'],
 ['p', '<b>Be > B</b> (9,32 contro 8,30). In Be strappi un 2s, in B un <b>2p</b>, che è più in alto in energia e più schermato: esce più facilmente. Lo stesso per Mg > Al.'],
 ['p', '<b>N > O</b> (14,53 contro 13,62). In N i tre 2p sono uno per casella. In O il quarto è <b>in coppia</b> con un altro, che lo respinge: ha una spinta in più per uscire. Lo stesso per P > S, di pochissimo.'],
 ['idea', 'Non serve dire «il guscio mezzo pieno è stabile» come una formula magica. La causa è fisica: due elettroni nello stesso orbitale si danno fastidio.'],
 ['h', 'Il salto dice il gruppo'],
 ['tab', ['', 'I_1 (eV)', 'I_2 (eV)', 'Quante volte'], [['Na', '5,14', '47,3', '9,2'], ['He', '24,6', '54,4', '2,2'], ['C', '11,3', '24,4', '2,2']]],
 ['p', 'Il secondo elettrone di Na sta nel guscio <b>pieno</b> sotto, il 2p⁶. È un altro piano del palazzo: più vicino, molto meno schermato. Per questo esiste Na⁺ e non Na²⁺.'],
 ['es', 'chi è?', 'Un elemento ha I₁ = 6,0, I₂ = 18,8, I₃ = 28,4, I₄ = 120 eV. In che gruppo sta?', [
  '<b>Rapporti.</b> 18,8/6,0 = 3,1; 28,4/18,8 = 1,5; 120/28,4 = 4,2.',
  '<b>Il salto</b> grande è fra il terzo e il quarto: i primi tre erano di valenza.'],
  'Gruppo 13. È l’alluminio (dati da tabella generale, non dalle slide), e infatti fa Al³⁺.'],
 ['p', 'Piccola conferma: I₂ dell’elio è 54,4 eV, il valore di Bohr per He⁺ trovato a d2a-2. Lì l’elettrone è uno solo, quindi la formula è esatta.'],
 ['err', 'Dire che I₁ è l’energia che l’atomo <b>libera</b>. La devi pagare.'],
 ['err', 'Dimenticare di guardare se il confronto cade su Be–B o N–O.'],
 ['ricorda', ['La definizione con la reazione.', 'Perché I₂ > I₁ sempre.', 'Le due eccezioni, con la causa.', 'Come trovi il gruppo dal salto.']],
 ['prova', [
  ['Chi ha I₂ più grande, Na o Mg?', 'Na: il secondo elettrone è nel guscio interno. In Mg è ancora un 3s.'],
  ['Metti in ordine crescente C, N, O.', 'C (11,26), O (13,62), N (14,53).'],
  ['Perché il cesio si usa nelle fotocellule?', 'Ha una ionizzazione molto bassa: è grande, l’elettrone è lontano.']]]
] },

'd3-4': { domanda: 'Il cloro vuole un elettrone in più, il neon no. Come lo misuri?', pezzi: [
 ['h', 'Attenzione alla convenzione della prof'],
 ['p', 'L’<b>affinità elettronica</b> (AE) misura quanto un atomo tiene a un elettrone <b>in più</b>. La slide 10 la definisce al contrario di molti libri: è l’energia per <b>togliere</b> l’elettrone all’anione.'],
 ['f', 'X⁻(g) + AE → X(g) + e⁻', [['AE positiva', 'l’anione va pagato per rompersi: quindi è stabile, l’atomo l’elettrone lo <b>voleva</b>'], ['AE grande', 'lo voleva molto']]],
 ['int', 'In molti libri e siti AE è il ΔE di X + e⁻ → X⁻, quindi <b>negativa</b> per il cloro: −349 invece di +349 kJ/mol. Stesso fatto, segno opposto. All’esame usa la definizione della prof, e scrivila.'],
 ['idea', 'Prestito e restituzione: se ricevere un elettrone ti «rende» 349, per ridarlo te ne chiedono 349. Stesso numero, visto da due parti.'],
 ['h', 'I valori'],
 ['tab', ['Riga', 'C', 'N', 'O', 'F'], [['2', '122', '*', '141', '328']]],
 ['tab', ['Riga', 'Si', 'P', 'S', 'Cl'], [['3', '134', '72', '200', '349']]],
 ['p', 'In kJ/mol, dalla slide 10. L’asterisco: in fase gassosa quell’anione non è stabile.'],
 ['fig', T.grafico({ h: 210, alt: 'Affinità elettronica degli alogeni: F 328, Cl 349, Br 325, I 295 chilojoule per mole; il massimo è il cloro.', x: [0, 5, ''], y: [260, 370, 'AE (kJ/mol)'], tx: [[1, 'F'], [2, 'Cl'], [3, 'Br'], [4, 'I']], ty: [[295, '295'], [325, '325'], [349, '349']], seg: [[1, 328, 2, 349, C.p], [2, 349, 3, 325, C.p], [3, 325, 4, 295, C.p]], punti: [[1, 328, C.d], [2, 349, C.p], [3, 325, C.p], [4, 295, C.p]], testi: [[0.35, 336, '328', { c: C.d }]] }), 'Gli alogeni (la scala parte da 260). Il fluoro, in rosa, «dovrebbe» stare in cima.'],
 ['ul', ['<b>In riga cresce</b>, con irregolarità: gli <b>alogeni</b> hanno i valori massimi, a loro manca un solo elettrone per chiudere il guscio.', '<b>Gas nobili</b>: niente anione. Il nuovo elettrone andrebbe in un guscio nuovo.', '<b>Be e Mg</b>: niente. Il 2s (3s) è pieno, dovrebbe andare in un p.', '<b>N</b>: niente. Il quarto 2p dovrebbe mettersi in coppia.']],
 ['p', 'Sono gli stessi motivi delle eccezioni di I₁. Non sono regole nuove.'],
 ['h', 'Il fluoro che non vince'],
 ['p', 'Cl (349) batte F (328), e S (200) batte O (141). F e O sono <b>minuscoli</b>: l’elettrone in più finisce in una stanza già affollata e viene respinto. Nel cloro c’è più spazio. In colonna, quindi, il massimo sta nella <b>terza</b> riga.'],
 ['es', 'dove sta l’elettrone?', 'Quanto costa passare un elettrone da Na a Cl, tutti e due gassosi? I₁(Na) = 5,14 eV; AE(Cl) = 349 kJ/mol; 1 eV per atomo vale 96,49 kJ/mol.', [
  '<b>Strapparlo a Na.</b> 5,14 · 96,49 = 496 kJ/mol.',
  '<b>Darlo a Cl.</b> Rende 349.',
  '<b>Bilancio.</b> 496 − 349 = 147 kJ/mol.'],
  'Servono ancora 147 kJ/mol. Quindi NaCl non esiste «perché Na vuole dare e Cl prendere»: a pagare il conto è l’attrazione fra gli ioni nel <b>reticolo</b> (dispensa 4).'],
 ['err', 'Confondere AE con elettronegatività. AE: atomo <b>solo</b>, energia misurabile. EN: atomo <b>in un legame</b>, scala convenzionale.'],
 ['err', 'Scrivere che il fluoro ha l’affinità più alta. Ha l’elettronegatività più alta; l’affinità più alta è del cloro.'],
 ['ricorda', ['La definizione della prof e il segno.', 'Chi ha valori altissimi e chi niente, col perché.', 'Perché Cl batte F.', 'AE contro elettronegatività.']],
 ['prova', [
  ['AE del carbonio 122, dell’azoto nessuna. Perché?', 'In C il nuovo elettrone trova una casella vuota; in N deve accoppiarsi.'],
  ['Su un libro trovi AE(F) = −328. È sbagliato?', 'No: è l’altra convenzione, energia del processo opposto.'],
  ['Gli alcalini hanno AE positiva?', 'Sì, piccola (Li 60, Na 53): c’è un posto libero nell’s.']]]
] },

'd3-5': { domanda: 'Perché i metalli stanno a sinistra?', pezzi: [
 ['h', 'Elettronegatività: chi tira la coperta'],
 ['p', 'Due atomi condividono una coppia di elettroni, come due persone una coperta. L’<b>elettronegatività</b> (EN) dice quanto forte ognuno la tira dalla sua parte. Ha senso solo <b>dentro un legame</b>. Non è un’energia: è un numero in una scala convenzionale.'],
 ['ul', ['<b>In riga cresce</b>, <b>in colonna cala</b>: i soliti due ingredienti.', 'Massima il <b>fluoro</b>, minimi cesio e francio.', 'I primi della classe: F, poi O, poi N e Cl quasi pari.']],
 ['int', 'Mulliken propose di calcolarla come <b>media</b> fra ionizzazione e affinità (è nella slide 11 della dispensa 4). Ha senso: tira forte chi non molla i suoi elettroni <b>e</b> vuole quelli degli altri.'],
 ['es', 'Mulliken con i numeri della dispensa', 'F: I₁ 17,42 eV, AE 328 kJ/mol. Na: 5,14 e 53. (1 eV vale 96,49 kJ/mol.)', [
  '<b>AE in eV.</b> F: 328/96,49 = 3,40. Na: 53/96,49 = 0,55.',
  '<b>Media.</b> F: ' + fr('17,42 + 3,40', '2') + ' = 10,41. Na: ' + fr('5,14 + 0,55', '2') + ' = 2,85.'],
  '10,41 contro 2,85 eV: il fluoro tira quasi quattro volte di più.'],
 ['h', 'Carattere metallico: l’altra faccia'],
 ['p', 'Un <b>metallo</b> è uno che gli elettroni li molla facilmente. Quindi il carattere metallico va esattamente al <b>contrario</b>: cresce verso sinistra e verso il basso.'],
 ['tab', ['', 'Metalli', 'Non metalli'], [['ionizzazione', 'bassa', 'alta'], ['fanno', 'cationi', 'anioni'], ['aspetto', 'lucidi', 'di rado lucidi'], ['si lavorano', 'malleabili, duttili', 'da solidi, fragili'], ['conducono', 'bene', 'male'], ['a T ambiente', 'solidi (tranne Hg)', 'spesso gas']]],
 ['fig', (function () {
  var h = '', S = [['B', 0, 0], ['Si', 1, 1], ['Ge', 1, 2], ['As', 2, 2], ['Sb', 2, 3], ['Te', 3, 3], ['At', 4, 4]], E = [['B', 'C', 'N', 'O', 'F'], ['Al', 'Si', 'P', 'S', 'Cl'], ['Ga', 'Ge', 'As', 'Se', 'Br'], ['In', 'Sn', 'Sb', 'Te', 'I'], ['Tl', 'Pb', 'Bi', 'Po', 'At']];
  E.forEach(function (r, i) { r.forEach(function (e, k) { var sm = S.some(function (z) { return z[0] === e; }) || e === 'Se', m = !sm && k <= i, c = sm ? C.d : m ? C.p : C.s; h += T.riq(12 + k * 40, 10 + i * 34, 36, 30, { c: c, f: c, op: 0.22, r: 3 }) + s(30 + k * 40, 30 + i * 34, e, { a: 'middle', b: sm }); }); });
  [['metalli', C.p, 44], ['semimetalli', C.d, 84], ['non metalli', C.s, 124]].forEach(function (z) { h += T.riq(222, z[2] - 12, 14, 14, { c: z[1], f: z[1], op: 0.4, r: 2 }) + s(242, z[2], z[0], { g: 13 }); });
  return T.svg(336, 186, 'Gruppi 13-17: semimetalli B, Si, Ge, As, Se, Sb, Te, At in diagonale fra i metalli in basso a sinistra e i non metalli in alto a destra', h);
 })(), 'Il confine a gradini della slide 16. I <b>semimetalli</b> stanno in mezzo e spesso sono semiconduttori: il silicio dei chip.'],
 ['slide', 'Nella slide 16 la casella di F porta il nome «ferro»: è il <b>fluoro</b>.'],
 ['p', 'Il confine è una convenzione: la tavola della dispensa 2 (slide 112) mette Se fra i non metalli e Po fra i semimetalli. In colonna 14 vedi tutto il passaggio: C non metallo, Si e Ge semimetalli, Sn e Pb metalli.'],
 ['idea', 'Circa tre quarti degli elementi sono metalli. Per forza: a essere elettronegativi si riesce solo in un angolino, in alto a destra.'],
 ['err', 'Mettere i gas nobili in cima all’elettronegatività. Di norma non fanno legami, quindi nella scala non si considerano.'],
 ['err', 'Mettere l’idrogeno fra i metalli perché sta a sinistra. È un non metallo.'],
 ['ricorda', ['Che cosa misura EN e perché non è un’energia.', 'Perché il carattere metallico va al contrario.', 'Quattro differenze fra metalli e non metalli.', 'Dove passa il confine.']],
 ['prova', [
  ['In HF chi tira di più?', 'F, moltissimo: è il più elettronegativo.'],
  ['Il più metallico fra Mg, Ca, Al?', 'Ca: più in basso.'],
  ['Perché Na conduce e S no?', 'Na molla l’elettrone esterno, S lo trattiene. Il modello completo è nella dispensa 4.']]]
] },

'd3-6': { domanda: '«Quale ha il raggio maggiore?» Come rispondi senza andare a memoria?', pezzi: [
 ['h', 'Quattro mosse'],
 ['ul', ['<b>Che cosa confronto?</b> Atomi o ioni? Se ioni, conta gli elettroni.', '<b>Riga o colonna?</b> Riga: comanda Z efficace. Colonna: comanda la distanza.', '<b>Eccezione?</b> Be–B e N–O per I₁; F–Cl e O–S per AE; salti di guscio per I₂.', '<b>Scrivi la causa</b> in una frase, con le parole «carica efficace», «distanza», «repulsione».']],
 ['h', 'E se sono in diagonale?'],
 ['p', 'Per esempio S e F. Passa da un <b>terzo</b> atomo che sta in riga con uno e in colonna con l’altro.'],
 ['es', 'passare dal ponte', 'Raggio: S o F?', [
  '<b>Ponte: Cl.</b> In riga con S, in colonna con F.',
  '<b>S contro Cl.</b> S più a sinistra: S > Cl (1,03 e 1,00).',
  '<b>Cl contro F.</b> Cl più in basso: Cl > F (1,00 e 0,72).'],
  'S > Cl > F. Se i due passi vanno nella stessa direzione la risposta è sicura.'],
 ['fig', (function () {
  var B = function (x, y, t, u, c) { return T.riq(x, y, 70, 48, { c: c, r: 6 }) + s(x + 35, y + 21, t, { a: 'middle', b: 1, c: c, g: 16 }) + s(x + 35, y + 40, u, { a: 'middle', g: 13 }); };
  return T.svg(336, 160, 'S 1,03, a destra Cl 1,00, sopra Cl c’è F 0,72', B(60, 100, 'S', '1,03 Å', C.s) + B(200, 100, 'Cl', '1,00 Å', C.p) + B(200, 10, 'F', '0,72 Å', C.d) + T.freccia(134, 124, 196, 124, C.tx) + T.freccia(235, 96, 235, 62, C.tx) + s(165, 114, 'cala', { a: 'middle', g: 13 }) + s(244, 84, 'cala', { g: 13 }));
 })(), 'Due passi, tutti e due in discesa.'],
 ['p', 'Se invece i due passi si <b>contraddicono</b> (per esempio Li contro Mg: scendendo cresce, andando a destra cala), la regola non basta e servono i dati: Li 1,52, Mg 1,60. Dirlo è una risposta giusta, tirare a caso no.'],
 ['es', 'tutto insieme', 'Metti in ordine di I₁ crescente: O, N, F, Na.', [
  '<b>Na</b> è l’unico della terza riga, e alcalino: il minimo.',
  '<b>O, N, F</b> in riga: verrebbe N < O < F.',
  '<b>Eccezione</b> N–O: si scambiano.'],
  'Na (5,14) < O (13,62) < N (14,53) < F (17,42).'],
 ['idea', 'Risposta da esame in due frasi: «N e O sono nello stesso periodo, quindi mi aspetterei O maggiore. Però in O l’elettrone che esce è accoppiato nel 2p e subisce repulsione, quindi I₁ di N è maggiore.»'],
 ['err', 'Confrontare Na⁺ con Na usando il numero di protoni. Sono uguali: qui cambiano gli elettroni e il guscio.'],
 ['ricorda', ['Le quattro mosse.', 'Il trucco del ponte e quando non funziona.', 'Le eccezioni, a voce, con la causa.']],
 ['prova', [
  ['Il più grande fra Mg²⁺, Na⁺, F⁻?', 'F⁻: tutti a 10 elettroni, F ha meno protoni.'],
  ['Elettronegatività: P o O?', 'O. Ponte: N (sopra P, a sinistra di O): P < N < O.'],
  ['Chi ha il salto più grande fra I₁ e I₂: Li, Be o B?', 'Li: dopo il primo elettrone resta il guscio 1s pieno.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
