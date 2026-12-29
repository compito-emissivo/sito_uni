/* Teoria del Blocco 4 · dispensa 13 (gas reali), 17 slide della prof.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d13_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figParete() {
 function sc(x0, cx, lato) {
  var h = T.riq(x0, 26, 140, 110, { c: C.tx, r: 0 }), i, a;
  for (i = 0; i < 10; i++) { a = i * Math.PI / 5; if (lato && Math.cos(a) > 0.2) continue; h += T.palla(cx + 36 * Math.cos(a), 81 + 36 * Math.sin(a), 6, C.p) + T.linea(cx + 13 * Math.cos(a), 81 + 13 * Math.sin(a), cx + 27 * Math.cos(a), 81 + 27 * Math.sin(a), C.mu); }
  return h + T.palla(cx, 81, 9, C.d);
 }
 return T.svg(336, 190, 'A sinistra una molecola in mezzo al gas, attratta da tutti i lati; a destra una vicino alla parete, attratta solo verso l’interno', sc(14, 84, 0) + sc(182, 308, 1) + T.freccia(296, 81, 238, 81, C.s) + s(84, 156, 'nel mezzo:', { a: 'middle', g: 13 }) + s(84, 176, 'tirata pari', { a: 'middle', b: 1 }) + s(252, 156, 'alla parete:', { a: 'middle', g: 13 }) + s(252, 176, 'tirata indietro', { a: 'middle', b: 1, c: C.s }));
}
/* Isoterme di van der Waals in grandezze ridotte; a T/Tc = 0,9 il tratto piatto è quello di equilibrio. */
function iso(t) { return function (v) { return 8 * t / (3 * v - 1) - 3 / v / v; }; }
function pv(dH, Tb) { return function (t) { return Math.exp(-dH / 8.31 * (1 / (t + 273.15) - 1 / (Tb + 273.15))); }; }

SITO.teoria('chimica', 'b4', {
'd13': { filo: 'Il gas ideale non diventa mai liquido, per quanto lo schiacci: non ha attrazioni. I gas veri sì. Questa dispensa rimette a posto le due bugie della 11 (molecole senza volume e senza attrazione), e da lì arrivano la liquefazione, il punto critico e la <b>tensione di vapore</b>, che è l’ingresso del blocco 5.' },

'd13-1': { domanda: 'PV = nRT funziona benissimo. Fino a quando?', pezzi: [
 ['h', 'Quando le molecole si accorgono l’una dell’altra'],
 ['p', 'Il modello ideale regge finché le molecole sono <b>lontane</b> e <b>veloci</b>. Se le schiacci (P alta) si toccano; se le raffreddi (T bassa) le attrazioni fanno presa. In tutti e due i casi il gas si avvicina a diventare liquido, e PV = nRT sbaglia.'],
 ['p', 'Per misurare <b>quanto</b> sbaglia si usa un numero solo, il fattore di comprimibilità z.'],
 ['f', 'z = ' + fr('P · V', 'n · R · T'), [['z', 'vale 1 per un gas ideale; più è lontano da 1, meno è ideale'], ['P · V = z · nRT', 'la forma della slide 2: è la legge ideale corretta con z']]],
 ['tab', ['z', 'Comanda', 'Il gas vero'], [['= 1', 'nessuno', 'è come l’ideale'], ['< 1', 'l’<b>attrazione</b>', 'occupa meno del previsto'], ['> 1', 'l’<b>ingombro</b>', 'occupa più del previsto']]],
 ['fig', T.grafico({ alt: 'Fattore z in funzione della pressione, andamento schematico: parte da 1, scende sotto 1 dove dominano le attrazioni, poi risale sopra 1 dove domina l’ingombro.', x: [0, 10, 'P'], y: [0.4, 1.8, 'z'], ty: [[1, '1']], curve: [{ f: function (p) { return 1 - 0.42 * p * Math.exp(-p / 1.9) + 0.0085 * p * p; }, c: C.p, a: 9.7 }], seg: [[0, 1, 10, 1, C.mu, 1]], testi: [[1.0, 0.52, 'si attraggono', { c: C.d }], [5.4, 1.5, 'si toccano', { c: C.s }], [0.5, 1.07, 'ideale', {}]] }), 'Andamento <b>schematico</b>, come quello di CH₄ nella slide 2. A pressione bassa tutti partono da 1.'],
 ['p', 'La storia raccontata dalla curva: a P bassa le molecole sono lontane, z = 1. Schiacciando si avvicinano e si <b>attraggono</b>: si stringono da sole più del previsto, z scende. Schiacciando ancora arrivano a <b>toccarsi</b>: non si comprimono più, z sale.'],
 ['idea', 'Più il gas ha attrazioni forti, più il buco sotto 1 è profondo. Nella slide 2 NH₃ (legami a idrogeno) scende fin quasi a 0,1; H₂, che non attrae quasi niente, non scende mai. Scaldando il buco si riempie.'],
 ['h', 'Gli «stati corrispondenti»'],
 ['p', 'Ogni gas ha la sua curva, ma c’è un trucco: se misuri T e P in rapporto ai valori critici di quel gas, le curve <b>quasi si sovrappongono</b>. Così basta un grafico per tutti (slide 3–5).'],
 ['f', 'T_r = ' + fr('T', 'T_c') + '     P_r = ' + fr('P', 'P_c'), [['T_c, P_c', 'temperatura e pressione critiche del gas (tabella in d13-3), T in kelvin'], ['uso', 'calcoli T_r e P_r, leggi z sul grafico, poi PV = z · nRT']]],
 ['es', 'z dal grafico', 'Un gas ha T_c = 200 K e P_c = 50 atm. A 300 K e 100 atm, da un diagramma leggi z = 0,80 (valore inventato). Volume di 1 mol?', [
  '<b>Ridotte.</b> T_r = 300/200 = 1,5; P_r = 100/50 = 2,0. Con queste si legge z.',
  '<b>Ideale.</b> ' + fr('0,0821 · 300', '100') + ' = 0,246 L.',
  '<b>Vero.</b> 0,80 · 0,246 = 0,197 L.'],
  '0,197 L: il 20% in meno di quello ideale.'],
 ['p', 'Per una <b>miscela</b> la slide 6 usa la regola di Kay: T_c e P_c «finte», medie dei singoli gas pesate con le frazioni molari. Poi tutto come prima. Funziona meglio con molecole apolari e simili fra loro.'],
 ['err', 'Pensare che z < 1 voglia dire «gas compresso» e z > 1 «gas espanso». z confronta il gas vero con l’<b>ideale</b> alla stessa T e P.'],
 ['err', 'Dire che un gas è reale o ideale per natura. Lo <b>stesso</b> gas è quasi ideale a 1 atm e lontanissimo a 200.'],
 ['ricorda', ['Le due condizioni in cui il modello ideale cede.', 'Che cosa vuol dire z minore e maggiore di 1.', 'Perché la curva prima scende e poi sale.', 'A che servono T_r e P_r.']],
 ['prova', [
  ['Aria a 1 atm e 20 °C: puoi usare PV = nRT?', 'Sì, z è praticamente 1.'],
  ['Alla stessa T e P, z = 0,7 e z = 0,95: chi ha attrazioni più forti?', 'Il primo, verosimilmente: si scosta di più verso il basso.'],
  ['Perché scaldando z si avvicina a 1?', 'L’energia cinetica cresce e le attrazioni diventano trascurabili.']]]
] },

'd13-2': { domanda: 'Come si corregge una formula che ignora due cose vere?', pezzi: [
 ['h', 'Una correzione per ogni bugia'],
 ['p', 'Van der Waals prende PV = nRT e aggiusta <b>P</b> e <b>V</b>, uno alla volta. Se capisci le due correzioni, la formula la ricostruisci da solo.'],
 ['h', 'Prima bugia: molecole senza volume'],
 ['p', 'Le molecole un po’ di posto lo occupano. Lo spazio in cui possono muoversi non è tutto V, ma <b>V − nb</b>. b si chiama <b>covolume</b>: è lo spazio «proibito» da una mole. Molecole grosse, b grande.'],
 ['h', 'Seconda bugia: nessuna attrazione'],
 ['fig', figParete(), 'Slide 7. Chi sta per colpire la parete è trattenuto dalle molecole alle sue spalle: urta più piano.'],
 ['p', 'Quindi la pressione <b>misurata</b> è più bassa di quella che avrebbe senza attrazioni. Per tornare a quella «ideale» bisogna <b>aggiungere</b> quello che manca. Quanto? Dipende da quante molecole tirano (n/V) e da quante vengono tirate (di nuovo n/V): in tutto <b>a · n²/V²</b>.'],
 ['f', '(P + ' + fr('a · n²', 'V²') + ') · (V − n · b) = n · R · T', [['P, V', 'quelli che <b>misuri</b>: manometro e recipiente'], ['a', 'forza delle attrazioni, in atm·L²/mol²'], ['b', 'covolume, in L/mol'], ['R', '0,0821, perché a e b sono in atm e litri']]],
 ['idea', '<b>a</b> come <b>a</b>ttrazione. <b>b</b> come <b>b</b>iglia, l’ingombro. Se a = 0 e b = 0 torna PV = nRT.'],
 ['tab', ['Gas', 'a', 'b', 'Perché'], [['He', '0,034', '0,0237', 'piccolo, quasi non attrae'], ['N₂', '1,39', '0,0391', 'London'], ['CO₂', '3,59', '0,0427', 'London, più elettroni'], ['NH₃', '4,17', '0,0371', 'legami a idrogeno'], ['H₂O', '5,46', '0,0305', 'legami a idrogeno forti']]],
 ['p', 'Per i conti conviene isolare P:'],
 ['f', 'P = ' + fr('nRT', 'V − nb') + ' − ' + fr('a · n²', 'V²'), [['primo pezzo', 'con meno spazio la pressione <b>sale</b>'], ['secondo pezzo', 'l’attrazione la fa <b>scendere</b>']]],
 ['es', 'slide 11, parte a', '1 mol di O₂ in 15 L a 20 °C. Di quanto differisce la pressione di van der Waals da quella ideale? a = 1,36; b = 0,03183.', [
  '<b>Ideale.</b> ' + fr('0,0821 · 293,15', '15') + ' = 1,6045 atm.',
  '<b>Primo pezzo.</b> ' + fr('0,0821 · 293,15', '15 − 0,03183') + ' = 1,6079 atm.',
  '<b>Secondo pezzo.</b> 1,36/15² = 0,0060 atm.',
  '<b>P vera.</b> 1,6079 − 0,0060 = 1,6019 atm.',
  '<b>Differenza.</b> ' + fr('1,6019 − 1,6045', '1,6045') + ' = −0,0016, cioè −0,16%.'],
  '−0,16%, come dice la slide. A 15 L e 1,6 atm il gas ideale è perfetto. A −60 °C viene −0,3%: più freddo, più attrazione.'],
 ['es', 'dove invece conta', '1 mol di CO₂ in 0,50 L a 300 K.', [
  '<b>Ideale.</b> ' + fr('0,0821 · 300', '0,50') + ' = 49,3 atm.',
  '<b>Van der Waals.</b> ' + fr('0,0821 · 300', '0,50 − 0,0427') + ' − ' + fr('3,59', '0,50²') + ' = 39,5 atm.'],
  '39,5 invece di 49,3 atm: il 20% in meno. Trenta volte più stretto, e l’ideale non va più bene.'],
 ['slide', 'La slide 7 scrive il covolume come (4/3)πd³ per ogni molecola. Quella sfera proibita però è <b>condivisa</b> fra due molecole, quindi se ne conta metà: b = (2/3)πd³ · N_A. Negli esercizi non cambia niente, perché b è dato in tabella.'],
 ['p', 'La prof lo dice esplicitamente (slide 9): nelle reazioni si usa il gas perfetto. Van der Waals serve solo quando te lo chiedono o ti danno a e b.'],
 ['err', 'Mettere il meno davanti ad an²/V² nella parentesi. Nella parentesi si <b>somma</b>, perché P misurata è bassa. Il meno compare solo dopo aver isolato P.'],
 ['err', 'Usare R = 8,31 con a e b della tabella. Sono in atm e litri: 0,0821.'],
 ['ricorda', ['Le due correzioni, ognuna con la sua ragione.', 'Perché n/V è al quadrato.', 'Il significato di a e b, con un gas dove a è grande.', 'Come si isola P.']],
 ['prova', [
  ['Quale termine conta di più a pressioni altissime?', 'L’ingombro, nb: V si avvicina a nb e il primo pezzo esplode.'],
  ['Perché a di NH₃ è tre volte quella di N₂?', 'NH₃ fa legami a idrogeno, N₂ ha solo forze di London.'],
  ['Una P vera più bassa di quella ideale: chi vince?', 'L’attrazione.']]]
] },

'd13-3': { domanda: 'La bombola di propano è piena di liquido, quella di ossigeno no, anche a 200 atm. Perché?', pezzi: [
 ['h', 'C’è una temperatura oltre la quale non si può'],
 ['p', 'Per fare un liquido l’attrazione deve <b>trattenere</b> le molecole. Se corrono troppo, puoi avvicinarle quanto vuoi: rimbalzano via lo stesso. La temperatura oltre cui nessuna pressione basta è la <b>temperatura critica T_c</b>.'],
 ['ul', ['<b>T_c</b>: sopra questa temperatura il gas non si liquefa per sola compressione.', '<b>P_c</b>: la pressione che serve per liquefarlo proprio a T_c.']],
 ['tab', ['Gas', 'T_c (°C)', 'P_c (atm)', 'Attrazioni'], [['He', '−268', '2,3', 'debolissime'], ['N₂', '−147', '33,5', 'deboli'], ['O₂', '−119', '49,7', 'deboli'], ['CO₂', '31', '72,8', 'medie'], ['NH₃', '132,6', '111,5', 'forti'], ['H₂O', '374', '217,7', 'molto forti']]],
 ['p', 'La T_c è un altro termometro delle attrazioni, come a di van der Waals e come il punto di ebollizione. L’ossigeno a 20 °C è 139 gradi <b>sopra</b> la sua T_c: resta gas a qualunque pressione. Il propano ha T_c circa 97 °C: a 20 °C basta qualche atmosfera e diventa liquido.'],
 ['h', 'Il diagramma di Andrews'],
 ['p', 'È il piano P–V con le isoterme di un gas vero. Leggilo da destra a sinistra: stai schiacciando a temperatura costante.'],
 ['fig', T.grafico({ alt: 'Isoterme di un gas reale nel piano pressione volume. Sotto la temperatura critica c’è un tratto orizzontale dove liquido e vapore convivono; alla critica si riduce a un flesso; sopra la curva è liscia.', x: [0, 4, 'V/V_c'], y: [0, 2, 'P/P_c'], tx: [[1, '1']], ty: [[1, '1']], curve: [{ f: iso(1.12), c: C.d, da: 0.71, a: 3.9 }, { f: iso(1), c: C.s, da: 0.58, a: 3.9 }, { f: iso(0.9), c: C.p, da: 0.515, a: 0.603 }, { f: function () { return 0.647; }, c: C.p, da: 0.603, a: 2.349 }, { f: iso(0.9), c: C.p, da: 2.349, a: 3.9 }], punti: [[1, 1, C.s]], testi: [[1.35, 1.6, 'sopra T_c: sempre gas', { c: C.d }], [1.12, 1.08, 'C', { c: C.s, b: 1 }], [0.85, 0.44, 'liquido + vapore', { c: C.p }], [2.95, 0.25, 'vapore', { c: C.p }]] }), 'Calcolato con van der Waals. Azzurra: sotto T_c. Gialla: a T_c. Rosa: sopra.'],
 ['ul', ['<b>Tratto a destra</b> (azzurra): è vapore, schiacci e P sale.', '<b>Tratto piatto</b>: comincia a condensare. Schiacci ma P <b>non sale</b>, perché il vapore diventa liquido e lascia posto. Qui P è la tensione di vapore.', '<b>Tratto ripido a sinistra</b>: è tutto liquido. Non si comprime più, P schizza su.']],
 ['idea', 'Salendo di temperatura il tratto piatto si <b>accorcia</b>: liquido e vapore si somigliano sempre di più. A T_c è lungo zero: è il punto critico C, lo stesso della dispensa 10.'],
 ['h', 'Gas o vapore?'],
 ['p', 'Nel linguaggio comune sono sinonimi, qui no. <b>Vapore</b>: sotto la sua T_c, basta schiacciare per liquefarlo. <b>Gas</b>: sopra la sua T_c, prima devi raffreddarlo.'],
 ['es', 'classificare', 'A 25 °C: CO₂, N₂ e NH₃ sono gas o vapori?', [
  '<b>CO₂.</b> T_c 31 °C, più alta di 25: vapore.',
  '<b>N₂.</b> T_c −147 °C, molto più bassa: gas.',
  '<b>NH₃.</b> T_c 132,6 °C: vapore.'],
  'CO₂ e NH₃ si liquefanno schiacciandole, N₂ no. A 35 °C la CO₂ passerebbe dall’altra parte.'],
 ['int', 'Per avere azoto liquido si comprime, si raffredda e si lascia espandere più volte, finché scende sotto −147 °C. A 1 atm bolle a −196 °C.'],
 ['err', 'Dire che un gas sopra T_c «non si può liquefare mai». Non <b>per sola compressione</b>. Se prima lo raffreddi sotto T_c, sì.'],
 ['err', 'Pensare che durante la condensazione isoterma la pressione aumenti. Nel tratto piatto resta costante finché c’è ancora vapore.'],
 ['ricorda', ['T_c e P_c, con parole tue.', 'I tre pezzi di un’isoterma sotto T_c.', 'La differenza fra gas e vapore.', 'Il legame fra T_c e attrazioni.']],
 ['prova', [
  ['Chi è più facile da liquefare a 20 °C: Cl₂ (T_c 144 °C) o CH₄ (−82,8 °C)?', 'Cl₂: è sotto la sua T_c, basta comprimerlo.'],
  ['Schiacci del vapore a T costante e P smette di salire. Che cosa sta succedendo?', 'Sta condensando: convivono liquido e vapore.'],
  ['Perché l’elio ha la T_c più bassa di tutti?', 'È piccolo, apolare, con due soli elettroni: attrazioni di London debolissime.']]]
] },

'd13-4': { domanda: 'In montagna l’acqua bolle prima, ma la pasta ci mette di più. Non è una contraddizione?', pezzi: [
 ['h', 'La tensione di vapore'],
 ['p', 'Chiudi un po’ d’acqua in un barattolo. Le molecole più veloci scappano e diventano vapore; alcune, sbattendo, rientrano. Quando le due cose si pareggiano sei all’equilibrio, e la pressione di quel vapore è la <b>tensione di vapore</b> (o pressione di vapore).'],
 ['ul', ['Dipende dalla <b>sostanza</b>: attrazioni deboli, molti scappano, tensione alta.', 'Dipende dalla <b>temperatura</b>: più caldo, molti di più.', '<b>Non</b> dipende da quanto liquido c’è né dalla grandezza del barattolo.']],
 ['h', 'Che cosa vuol dire bollire'],
 ['p', 'Una bolla dentro il liquido si apre solo se il vapore che contiene spinge almeno quanto l’atmosfera fuori. Quindi si bolle quando <b>tensione di vapore = pressione esterna</b>. A 1 atm per l’acqua succede a 100 °C.'],
 ['fig', T.grafico({ alt: 'Tensione di vapore di alcol etilico e acqua in funzione della temperatura: l’alcol arriva a 1 atmosfera a 78 gradi, l’acqua a 100.', x: [30, 112, 'T (°C)'], y: [0, 1.5, 'P (atm)'], tx: [[50, '50'], [78, '78'], [100, '100']], ty: [[1, '1']], curve: [{ f: pv(38600, 78), c: C.d, a: 88 }, { f: pv(40800, 100), c: C.p, a: 110 }], seg: [[30, 1, 112, 1, C.mu, 1]], punti: [[78, 1, C.s], [100, 1, C.s]], testi: [[45, 0.68, 'alcol etilico', { c: C.d }], [94, 0.5, 'acqua', { c: C.p }], [34, 1.07, '1 atm', {}]] }), 'Slide 15, ricalcolata con i ΔH della prof. L’alcol ha attrazioni più deboli: curva più in alto, bolle prima.'],
 ['idea', 'Ora la pasta. In montagna la pressione è minore, quindi l’acqua bolle a meno di 100 °C. Bolle <b>prima</b>, ma è <b>meno calda</b>, e la cottura dipende dalla temperatura. Nella pentola a pressione succede il contrario.'],
 ['h', 'La formula'],
 ['passi', 'Clapeyron + gas ideale (slide 14)', [
  [fr('dP', 'dT') + ' = ' + fr('ΔH_e', 'T · ΔV'), 'dispensa 10, dal liquido al vapore'],
  ['ΔV ≈ V_{vapore} = ' + fr('RT', 'P'), 'il liquido occupa pochissimo; il vapore lo tratto da ideale'],
  [fr('dP', 'P') + ' = ' + fr('ΔH_e', 'R') + ' · ' + fr('dT', 'T²'), 'sostituisco e metto P da una parte, T dall’altra'],
  ['ln P = −' + fr('ΔH_e', 'RT') + ' + C', 'integro: ln P contro 1/T è una retta che scende']]],
 ['f', 'ln' + fr('P_2', 'P_1') + ' = ' + fr('ΔH_e', 'R') + ' · (' + fr('1', 'T_1') + ' − ' + fr('1', 'T_2') + ')', [['ΔH_e', 'entalpia di evaporazione, in <b>J</b>/mol'], ['R', '8,31 J/(mol·K)'], ['T_1, T_2', 'in kelvin; nota l’ordine: prima 1/T_1']]],
 ['p', 'È la stessa forma di van ’t Hoff (dispensa 17). Non è un caso: evaporare è un equilibrio, e la sua K è proprio la pressione del vapore.'],
 ['slide', 'Nel riquadro della slide 14 è scritto <b>log</b>. Deve essere <b>ln</b>, come si vede dall’integrale e dalla riga «ln P» accanto. Con il log in base 10 verrebbe un esponente 2,3 volte sbagliato.'],
 ['es', 'acqua a 90 °C', 'A 100 °C la tensione di vapore dell’acqua è 1 atm; ΔH_e = 40,8 kJ/mol. Quanto vale a 90 °C?', [
  '<b>Kelvin.</b> T_1 = 373,15; T_2 = 363,15.',
  '<b>Parentesi.</b> 1/373,15 − 1/363,15 = −7,38 · 10⁻⁵ K⁻¹.',
  '<b>Logaritmo.</b> ' + fr('40800', '8,31') + ' · (−7,38 · 10⁻⁵) = −0,362.',
  '<b>Pressione.</b> P_2 = e^{−0,362} = 0,70 atm.'],
  '0,70 atm. Letto al contrario: dove l’aria preme 0,70 atm, circa a 3000 m, l’acqua bolle a 90 °C.'],
 ['es', 'pentola a pressione', 'A che temperatura bolle l’acqua a 2,0 atm?', [
  '<b>Isolo 1/T_2.</b> ' + fr('1', 'T_2') + ' = ' + fr('1', '373,15') + ' − ' + fr('8,31 · 0,693', '40800') + ', dove 0,693 è ln 2.',
  '<b>Conto.</b> 2,680 · 10⁻³ − 1,41 · 10⁻⁴ = 2,539 · 10⁻³ K⁻¹.',
  '<b>Temperatura.</b> 1/(2,539 · 10⁻³) = 394 K.'],
  'Circa 121 °C. Venti gradi in più e i ceci cuociono in un terzo del tempo.'],
 ['err', 'ΔH in kJ con R in J. L’esponente viene mille volte più piccolo e P_2 risulta quasi uguale a P_1.'],
 ['err', 'Dire che la tensione di vapore cresce se c’è più liquido. Cresce solo la <b>quantità</b> di vapore che puoi produrre, non la pressione di equilibrio.'],
 ['err', 'Usare i °C dentro 1/T.'],
 ['ricorda', ['Che cos’è la tensione di vapore e da che cosa dipende.', 'La condizione di ebollizione.', 'La formula con ln e il controllo: più freddo, P minore.', 'Che cosa si ricava dalla pendenza di ln P contro 1/T.']],
 ['prova', [
  ['Alla stessa T, l’etere ha tensione di vapore più alta dell’acqua. Chi bolle prima?', 'L’etere: raggiunge 1 atm a una temperatura più bassa.'],
  ['Puoi far bollire l’acqua a 25 °C?', 'Sì, abbassando la pressione sotto la sua tensione di vapore a 25 °C, circa 0,03 atm.'],
  ['Raddoppi il volume del barattolo (c’è ancora liquido). La pressione del vapore?', 'Torna uguale: evapora altro liquido.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
