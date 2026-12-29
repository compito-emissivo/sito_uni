/* Teoria del Blocco 5 · dispensa 15 (termodinamica e termochimica), 32 slide della prof. Convenzione della prof: q e w positivi se entrano nel sistema.
 * Conti rifatti in tests/teoria_test.js e tests/teoria_d15_test.js. Formato dei pezzi e disegni: js/core/teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C;

function figSistemi() {
 return T.svg(330, 150, 'Tre sistemi. Isolato: non entra e non esce niente. Chiuso: passa solo energia. Aperto: passano materia ed energia.', [['Isolato', []], ['Chiuso', ['energia']], ['Aperto', ['energia', 'materia']]].map(function (z, k) {
  var x = 12 + k * 108, h = s(x + 40, 18, z[0], { a: 'middle', b: 1 }) + T.riq(x + 8, 30, 64, 64, { c: C.tx, f: C.p, op: 0.2 });
  z[1].forEach(function (n, i) { var y = 50 + i * 24, c = i ? C.d : C.s; h += T.freccia(x + 40, y, x + 88, y, c) + T.freccia(x + 50, y, x + 26, y, c) + s(x + 40, 114 + i * 17, n, { a: 'middle', g: 13, c: c }); });
  return h + (z[1].length ? '' : s(x + 40, 114, 'niente', { a: 'middle', g: 13, c: C.mu }));
 }).join(''));
}
function figSegni() {
 var h = T.riq(110, 34, 110, 112, { c: C.tx, f: C.p, op: 0.18 }) + s(165, 94, 'SISTEMA', { a: 'middle', b: 1 });
 h += T.freccia(20, 62, 108, 62, C.ok) + s(12, 52, 'q > 0', { c: C.ok, b: 1 }) + T.freccia(222, 62, 312, 62, C.rv) + s(262, 52, 'q < 0', { c: C.rv, b: 1 });
 h += T.freccia(20, 122, 108, 122, C.ok) + s(12, 112, 'w > 0', { c: C.ok, b: 1 }) + T.freccia(222, 122, 312, 122, C.rv) + s(262, 112, 'w < 0', { c: C.rv, b: 1 });
 return T.svg(330, 176, 'Il sistema al centro. Calore e lavoro che entrano sono positivi, quelli che escono negativi.', h + s(54, 168, 'entra: +', { a: 'middle', g: 13 }) + s(270, 168, 'esce: −', { a: 'middle', g: 13 }));
}
function figPistone() {
 return [['Prima', 86, 'V piccolo'], ['Dopo: espansione', 50, 'V grande']].map(function (z, k) {
  var h = s(100, 18, z[0], { a: 'middle', b: 1 }) + '<path d="M50 30V150H150V30" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(51, z[1] + 10, 98, 140 - z[1], { f: C.p, op: 0.3, r: 0 }) + T.riq(52, z[1], 96, 10, { f: C.mu, r: 0 }), i;
  for (i = 0; i < 3; i++) h += T.freccia(70 + i * 30, z[1] - 24, 70 + i * 30, z[1] - 2, C.d);
  for (i = 0; i < 7; i++) h += T.palla(64 + (i * 29) % 76, 140 - (i * 23) % (k ? 74 : 40), 4, C.p);
  return T.svg(200, 172, z[0] + ', ' + z[2] + ', sotto la stessa pressione esterna.', h + s(156, 46, 'P_{est}', { c: C.d, g: 13 }) + s(100, 167, z[2], { a: 'middle', g: 13, c: C.mu }));
 });
}
function figRiscaldamento() {
 var R = function (y, n, v, nota, c) { return s(12, y - 6, n, { g: 13 }) + T.riq(12, y, v, 20, { f: c, op: 0.75 }) + (nota ? T.riq(12 + v, y, 100, 20, { f: C.s, op: 0.75 }) + s(12 + v + 50, y + 38, nota, { a: 'middle', g: 13, c: C.s }) : ''); };
 return T.svg(330, 150, 'A volume costante il calore va tutto nella temperatura. A pressione costante serve lo stesso calore più quello speso per spingere il pistone.', R(34, 'V costante: q_v', 150, '', C.p) + R(88, 'P costante: q_p', 150, 'per spingere: P·ΔV', C.p) + s(87, 126, 'per scaldare', { a: 'middle', g: 13, c: C.p }));
}
function figHess() {
 return T.livelli(330, 220, 'Livelli di entalpia. In alto C e O2, in mezzo CO e mezzo O2, in basso CO2. Un salto diretto di meno 393,5 kJ, oppure due salti di meno 110,5 e meno 283,0.', [[40, 318, 40, 'C + O_2'], [130, 318, 96, 'CO + ½O_2'], [40, 318, 196, 'CO_2']], [[60, 42, 194, '−393,5 kJ', C.p], [146, 42, 94, '−110,5', C.s], [146, 98, 194, '−283,0 kJ', C.s]], 'H');
}
function figFormazione() {
 return T.livelli(330, 220, 'Livelli di entalpia: elementi in alto, reagenti in mezzo, prodotti in basso. Il salto da reagenti a prodotti è la differenza fra le due entalpie di formazione.', [[40, 318, 40, 'elementi (zero)'], [40, 170, 100, 'reagenti'], [40, 318, 190, 'prodotti']], [[60, 42, 98, 'ΔH°_f reag.', C.p], [226, 42, 188, 'ΔH°_f prod.', C.d], [120, 102, 188, 'ΔH°', C.s]], 'H');
}

SITO.teoria('chimica', 'b5', {
'd15': { filo: 'Qui si fa la <b>contabilità dell’energia</b>. Un sistema scambia energia in due modi soli, calore e lavoro, e niente si perde. Da questa idea esce tutto: perché la bomba calorimetrica misura ΔU, perché all’aria aperta conviene usare ΔH, e perché puoi calcolare il calore di una reazione senza mai farla.' },

'd15-1': { domanda: 'Vai da Denver a Chicago. Il dislivello dipende dalla strada che fai? E i chilometri?', pezzi: [
 ['h', 'Prima di tutto: chi stai guardando?'],
 ['p', 'Il <b>sistema</b> è il pezzo di mondo che ti interessa. L’<b>ambiente</b> è tutto il resto. In mezzo c’è un confine, che può essere vero (le pareti di una provetta) o immaginario. In chimica di solito il sistema sono i reagenti e i prodotti: l’acqua intorno, il recipiente e il termometro sono già ambiente.'],
 ['fig', figSistemi(), 'Isolato: un thermos ideale. Chiuso: una bottiglia tappata, si scalda ma non perde niente. Aperto: una pentola senza coperchio.'],
 ['p', 'Sembra pignoleria, ma è la causa numero uno dei segni sbagliati: «calore ceduto» non vuol dire niente se non dici <b>da chi</b>.'],
 ['h', 'Funzioni di stato'],
 ['p', 'La slide 6 usa due città. Denver è a 1605 m, Chicago a 200 m. Il dislivello è 1405 m <b>qualunque strada tu faccia</b>. I chilometri invece cambiano: 1600 per la via diretta, 3150 passando da Memphis.'],
 ['p', 'Il dislivello si comporta come una <b>funzione di stato</b>: dipende solo da dove parti e dove arrivi. I chilometri dipendono dal percorso. In termodinamica:'],
 ['tab', ['', 'Funzioni di stato', 'Dipendono dal percorso'], [['Chi sono', 'P, V, T, U, H, S, G', 'q (calore) e w (lavoro)'], ['Si scrivono', 'con Δ: ΔU = U_f − U_i', 'senza Δ: solo q e w'], ['Città', 'dislivello', 'chilometri']]],
 ['idea', 'Il vantaggio è enorme: se una grandezza è funzione di stato, puoi calcolarla su una strada <b>inventata</b>, più comoda di quella vera. È il trucco dietro la legge di Hess e dietro l’entropia.'],
 ['h', 'Reversibile e irreversibile'],
 ['p', 'Uno <b>stato termodinamico</b> è una condizione di equilibrio: P e T sono uguali dappertutto e non cambiano. Se tiri un pistone di colpo, mentre il gas si espande è un vortice: in quel momento «la pressione del gas» non esiste, perché ogni punto ha la sua (slide 5).'],
 ['p', 'Se invece tiri pianissimo, il gas passa per tanti stati di equilibrio, uno dopo l’altro: il processo è <b>quasi statico</b>. È <b>reversibile</b> se in più puoi tornare indietro lasciando sistema <b>e ambiente</b> esattamente com’erano.'],
 ['ul', ['Basta un po’ di attrito, o un passaggio di calore tra due temperature diverse, e il processo è <b>irreversibile</b>.', 'Tutti i processi veri sono irreversibili. Quello reversibile è un caso limite, utile perché si calcola bene.']],
 ['err', 'Dire «lento, quindi reversibile». Un processo può essere lentissimo e avere attrito: è quasi statico, ma non torna indietro gratis. La slide 4 lo dice apposta.'],
 ['slide', 'Nella slide 6 il conto dell’altitudine è scritto «160,12 − 200 = 1405,12». È saltata una cifra: 1605,12 − 200 = 1405,12.'],
 ['ricorda', ['Che differenza c’è tra sistema isolato, chiuso e aperto, con un esempio ciascuno.', 'Che cos’è una funzione di stato, e quali grandezze non lo sono.', 'Che cosa serve perché un processo sia reversibile.']],
 ['prova', [
  ['Un gas fa un giro completo e torna a P, V e T di partenza. Quanto vale ΔU? E q?', 'ΔU = 0, perché inizio e fine coincidono. Di q non puoi dire niente: dipende dal giro. Sai solo che q + w = 0.'],
  ['Una tazza di caffè aperta sul tavolo: che sistema è?', 'Aperto: perde calore e anche vapore, cioè materia.'],
  ['Perché non si scrive Δq?', 'Perché un corpo non «ha» un calore iniziale e uno finale. Il calore è un passaggio, non una proprietà: si scrive q.']]]
] },

'd15-2': { domanda: 'Un gas spinge un pistone verso l’alto. Il lavoro è positivo o negativo?', pezzi: [
 ['h', 'La regola dei segni'],
 ['p', 'Dipende dalla convenzione, e la prof ne usa una sola: <b>ragiona come il conto in banca del sistema</b>. Quello che entra è positivo, quello che esce è negativo. Vale per il calore e vale per il lavoro.'],
 ['fig', figSegni(), 'Sempre dal punto di vista del sistema, mai dell’ambiente.'],
 ['p', 'Il gas che spinge il pistone sta <b>spendendo</b> energia per spostare qualcosa: il lavoro è negativo. Se sei tu a schiacciare il gas, gli dai energia: positivo.'],
 ['h', 'Da dove esce la formula'],
 ['fig', figPistone(), 'Fuori c’è sempre la stessa pressione. Per alzarsi il gas deve vincerla.'],
 ['passi', 'Dalla forza al volume (slide 8)', [
  ['w = −F · Δh', 'lavoro = forza per spostamento; il meno perché è il sistema a spenderlo'],
  ['w = −P_{est} · A · Δh', 'la forza è pressione per area del pistone'],
  ['w = −P_{est} · ΔV', 'area per altezza è il volume in più']]],
 ['f', 'w = −P_{est} · ΔV', [['P_{est}', 'la pressione <b>esterna</b>, quella che il gas deve vincere'], ['ΔV', 'V finale meno V iniziale']]],
 ['ul', ['Espansione: ΔV > 0, quindi w < 0.', 'Compressione: ΔV < 0, quindi w > 0.', 'Volume bloccato: ΔV = 0, quindi w = 0.', 'Espansione nel vuoto: P_{est} = 0, quindi w = 0. Il gas si allarga ma non spinge niente.']],
 ['idea', 'Il segno meno della formula fa tutto da solo. Non devi «decidere» il segno: calcola ΔV con il suo segno e lascialo lavorare.'],
 ['h', 'Le unità'],
 ['p', 'L’unità è il <b>joule</b>: 1 J = 1 N · m. In chimica trovi anche la <b>caloria</b>, 1 cal = 4,184 J: l’energia che scalda 1 g di acqua di un grado, da 14,5 a 15,5 °C.'],
 ['p', 'Attenzione a P in atm e V in litri: il prodotto esce in L · atm, non in joule. Il cambio è <b>1 L · atm = 101,325 J</b>. Se invece usi pascal e metri cubi sei già in joule.'],
 ['es', 'inventato per questa pagina', 'Un gas si espande da 2,0 L a 5,0 L contro una pressione esterna costante di 1,5 atm. Quanto vale w in joule?', [
  '<b>Variazione di volume.</b> ΔV = 5,0 − 2,0 = 3,0 L.',
  '<b>Formula.</b> w = −1,5 · 3,0 = −4,5 L · atm.',
  '<b>In joule.</b> −4,5 · 101,325 = −456 J.'],
  'w = −456 J. Negativo: il gas si è espanso, ha speso energia.'],
 ['h', 'Ma il lavoro non era forza per spostamento?'],
 ['p', 'Sì, ed è lo stesso di Fisica. La slide 7 fa vedere che spingendo un corpo il lavoro diventa energia cinetica, la slide 8 che sollevandolo diventa energia potenziale: w = mgΔh. In chimica il lavoro che conta quasi sempre è quello <b>pressione–volume</b>, perché quando una reazione produce gas deve farsi spazio nell’atmosfera.'],
 ['err', 'Usare la pressione del gas al posto di quella esterna. Coincidono solo se il processo è reversibile. In un’espansione di colpo conta quello che c’è <b>fuori</b>.'],
 ['err', 'Pescare da internet la formula w = +PΔV. Non è sbagliata: usa l’altra convenzione, dove w è il lavoro <b>fatto dal</b> gas. Lì il primo principio diventa ΔU = q − w. Mai mescolare le due.'],
 ['ricorda', ['La regola dei segni in una frase.', 'Perché nella formula c’è la pressione esterna.', 'Quando il lavoro pressione–volume è zero (due casi).', 'Quanti joule fa 1 L · atm, all’incirca.']],
 ['prova', [
  ['In un recipiente rigido una reazione produce molto gas. Quanto lavoro fa?', 'Zero: il volume non cambia. La pressione sale, ma senza spostamento non c’è lavoro.'],
  ['Zn + 2HCl → ZnCl₂ + H₂(g) in un becher aperto. Che segno ha w?', 'Negativo: l’idrogeno che si forma deve spostare l’aria per farsi spazio.'],
  ['Comprimi un gas da 4,0 L a 1,0 L con 2,0 atm. Quanto vale w in L · atm?', 'ΔV = 1,0 − 4,0 = −3,0 L, quindi w = −2,0 · (−3,0) = 6,0 L · atm. Positivo: gli hai dato energia.']]]
] },

'd15-3': { domanda: 'La stessa fiamma, lo stesso tempo: perché il ferro scotta e l’acqua è appena tiepida?', pezzi: [
 ['h', 'Calore e temperatura non sono la stessa cosa'],
 ['p', 'Il <b>calore</b> è energia che <b>passa</b> da un corpo a un altro perché hanno temperature diverse, sempre dal più caldo al più freddo, finché diventano uguali. Un corpo non «contiene» calore: ne scambia. La <b>temperatura</b> dice quanto si agitano le particelle.'],
 ['p', 'Con lo stesso calore, corpi diversi si scaldano in modo diverso. Quanto diverso lo dice la <b>capacità termica</b>.'],
 ['h', 'Tre versioni della stessa idea'],
 ['p', 'La domanda è sempre: quanti joule servono per salire di un grado? Cambia solo <b>di quanta roba</b> parli.'],
 ['tab', ['Nome', 'Riferita a', 'Unità', 'Calore'], [['Capacità termica C', 'l’oggetto intero', 'J/K', 'q = C · ΔT'], ['Calore specifico c_s', '1 grammo', 'J/(g·K)', 'q = M · c_s · ΔT'], ['Capacità molare c_m', '1 mole', 'J/(mol·K)', 'q = n · c_m · ΔT']]],
 ['p', 'C è <b>estensiva</b>: una piscina ha più capacità di un bicchiere. Le altre due sono <b>intensive</b>: dipendono dal materiale, non da quanto ne hai.'],
 ['slide', 'Nella slide 12 la lettera M è la <b>massa in grammi</b>, non la massa molare. Qui la tengo uguale alla prof, ma occhio a non confonderla.'],
 ['p', 'L’acqua ha un calore specifico altissimo: 4,184 J/(g · K). Il ferro ne ha circa 0,449, nove volte meno. Ecco perché la pentola scotta quando l’acqua è ancora tiepida.'],
 ['idea', 'Il segno viene da solo: ΔT = T_f − T_i. Se un corpo si raffredda ΔT è negativo e q esce negativo, cioè ceduto.'],
 ['h', 'Mettere a contatto due corpi'],
 ['p', 'Se nessun calore scappa fuori, quello che uno perde l’altro lo guadagna: <b>q_1 + q_2 = 0</b>. È l’unica equazione che serve.'],
 ['es', 'inventato per questa pagina', 'Butti 100 g di ferro a 100 °C in 200 g di acqua a 20 °C. A che temperatura si fermano? (c_s: ferro 0,449, acqua 4,184 J/(g·K))', [
  '<b>Capacità dei due corpi.</b> Ferro: 100 · 0,449 = 44,9 J/K. Acqua: 200 · 4,184 = 836,8 J/K.',
  '<b>Bilancio.</b> 44,9 · (T − 100) + 836,8 · (T − 20) = 0.',
  '<b>Raccolgo T.</b> T = ' + fr('44,9 · 100 + 836,8 · 20', '44,9 + 836,8') + ' = 24,1 °C.',
  '<b>Ha senso?</b> Deve stare tra 20 e 100, e molto vicino all’acqua perché l’acqua «pesa» venti volte di più.'],
  '24,1 °C. L’acqua quasi non si accorge del ferro.'],
 ['h', 'I calorimetri'],
 ['ul', ['<b>A ghiaccio</b> (slide 11): il calore scioglie ghiaccio. Il ghiaccio sciolto occupa meno posto, quindi il livello cala e dal calo si legge il calore.', '<b>A combustione</b>, o <b>bomba calorimetrica</b>: si brucia un campione in un recipiente d’acciaio chiuso, immerso in acqua. Si misura di quanto si scalda l’acqua. Il volume è bloccato, e nella prossima pagina vedrai che cosa cambia.']],
 ['fig', T.svg(330, 180, 'Bomba calorimetrica: un recipiente chiuso con il campione, immerso in acqua, dentro un contenitore isolante, con un termometro.', T.riq(60, 24, 160, 140, { c: C.mu, f: C.mu, op: 0.25, r: 10 }) + T.riq(74, 40, 132, 112, { f: C.p, op: 0.35 }) + T.riq(108, 74, 64, 60, { c: C.tx, f: 'var(--bg)' }) + T.palla(140, 108, 12, C.rv) + T.linea(192, 14, 192, 110, C.d, 0, 4) + T.palla(192, 114, 6, C.d) + T.linea(208, 60, 236, 60, C.mu) + s(240, 64, 'acqua', { g: 13 }) + T.linea(152, 108, 236, 108, C.mu) + s(240, 112, 'campione', { g: 13 }) + T.linea(218, 150, 236, 150, C.mu) + s(240, 154, 'isolante', { g: 13 }) + s(200, 18, 'termometro', { g: 13 })), 'La reazione scalda l’acqua: dalla temperatura dell’acqua risali al calore.'],
 ['es', 'bomba calorimetrica, inventato', 'Bruci 1,00 g di acido benzoico (122,12 g/mol) in una bomba che, acqua compresa, ha C = 10,0 kJ/K. La temperatura sale di 2,64 K. Quanto calore ha liberato una mole?', [
  '<b>Calore preso dal calorimetro.</b> q = 10,0 · 2,64 = 26,4 kJ.',
  '<b>Cambio lato.</b> La reazione ha perso quello che il calorimetro ha preso: q_{reazione} = −26,4 kJ.',
  '<b>Moli bruciate.</b> n = 1,00/122,12 = 0,00819 mol.',
  '<b>Per mole.</b> −26,4/0,00819 = −3223 kJ/mol.'],
  'Circa −3220 kJ/mol. Il segno meno dice che la reazione cede calore.'],
 ['err', 'Dimenticare il cambio di segno tra calorimetro e reazione. L’acqua si scalda (+), quindi la reazione ha ceduto (−).'],
 ['int', 'ΔT ha lo stesso valore in °C e in K: 5 gradi di differenza sono 5 kelvin. Non aggiungere 273 a una differenza.'],
 ['ricorda', ['La differenza tra calore e temperatura.', 'Quale capacità termica è estensiva e quali intensive.', 'L’equazione per due corpi a contatto.', 'Che cosa resta costante in una bomba calorimetrica.']],
 ['prova', [
  ['Quanti joule servono per portare 500 g di acqua da 20 a 80 °C?', '500 · 4,184 · 60 = 125520 J, cioè circa 126 kJ.'],
  ['Mescoli 100 g di acqua a 20 °C con 100 g di acqua a 60 °C. Serve la formula?', 'No: stessa massa e stesso materiale, viene la media, 40 °C.'],
  ['Perché al mare di sera l’acqua è più calda della sabbia?', 'L’acqua ha un calore specifico molto più alto: cede lo stesso calore abbassandosi di meno.']]]
] },

'd15-4': { domanda: 'Scaldi un gas e lui si espande. Tutto il calore che gli hai dato è rimasto dentro?', pezzi: [
 ['h', 'L’energia è un conto in banca'],
 ['p', 'L’<b>energia interna U</b> è tutta l’energia che il sistema ha dentro: moto delle particelle, attrazioni, legami. Quanta sia in totale non lo sai e non ti serve. Quello che misuri è <b>di quanto cambia</b>.'],
 ['p', 'E può cambiare in due modi soli: con il calore e con il lavoro. Il primo principio dice proprio questo.'],
 ['f', 'ΔU = q + w', [['ΔU', 'di quanto cambia l’energia interna del sistema'], ['q', 'calore: + se entra, − se esce'], ['w', 'lavoro: + se entra, − se esce']]],
 ['p', 'Rispondiamo alla domanda: no. Una parte del calore è uscita come lavoro, spesa per spingere. Dentro resta la differenza.'],
 ['es', 'inventato per questa pagina', 'Dai a un gas 500 J di calore. Lui si espande e fa 200 J di lavoro sull’ambiente. Quanto vale ΔU?', [
  '<b>Segno del calore.</b> Entra: q = +500 J.',
  '<b>Segno del lavoro.</b> Esce: w = −200 J.',
  '<b>Somma.</b> ΔU = 500 − 200 = 300 J.'],
  'ΔU = +300 J. Come incassare 500 euro e spenderne 200.'],
 ['h', 'Perché si dice che l’energia si conserva'],
 ['passi', 'Dal sistema all’universo (slide 15)', [
  ['q_{sis} = −q_{amb}', 'il calore che uno perde lo prende l’altro'],
  ['w_{sis} = −w_{amb}', 'lo stesso per il lavoro'],
  ['ΔU_{sis} = −ΔU_{amb}', 'sommo le due righe'],
  ['ΔU_{universo} = 0', 'l’energia cambia posto, non quantità']]],
 ['p', 'Joule lo dimostrò con un peso che, cadendo, faceva girare una pala nell’acqua: l’acqua si scaldava <b>senza nessuna fiamma</b>. Lavoro e calore sono due modi di consegnare la stessa cosa. Da lì viene 1 cal = 4,184 J.'],
 ['h', 'Strade diverse, stesso ΔU'],
 ['p', 'U è una funzione di stato, q e w no. Per lo stesso ΔU puoi dividere la spesa come vuoi:'],
 ['tab', ['Percorso', 'q', 'w', 'ΔU'], [['Volume bloccato', '+300 J', '0', '+300 J'], ['Si espande', '+500 J', '−200 J', '+300 J'], ['Solo compressione, isolato', '0', '+300 J', '+300 J']]],
 ['fig', T.svg(330, 176, 'Stesso ΔU di 300 J ottenuto in tre modi: solo calore, calore meno lavoro, solo lavoro.', T.linea(18, 140, 322, 140) + [['V bloccato', 300, 0], ['espansione', 500, -200], ['isolato', 0, 300]].map(function (z, k) { var x = 28 + k * 104, f = 0.2, h = ''; if (z[1]) h += T.riq(x, 140 - z[1] * f, 34, z[1] * f, { f: C.rv, op: 0.8, r: 0 }) + s(x + 17, 134 - z[1] * f, 'q', { a: 'middle', c: C.rv }); if (z[2]) h += T.riq(x + 38, z[2] > 0 ? 140 - z[2] * f : 140 - z[1] * f, 34, Math.abs(z[2]) * f, { f: C.p, op: 0.8, r: 0 }) + s(x + 55, z[2] > 0 ? 134 - z[2] * f : 134 - z[1] * f, 'w', { a: 'middle', c: C.p }); return h + s(x + 36, 162, z[0], { a: 'middle', g: 13 }); }).join('') + T.linea(18, 80, 322, 80, C.s, 1) + s(320, 14, 'riga gialla: ΔU = 300 J', { a: 'end', g: 13, c: C.s })), 'Nel caso di mezzo q arriva a 500, poi w ne toglie 200: si torna alla riga gialla.'],
 ['h', 'Il caso della bomba calorimetrica'],
 ['p', 'Se il volume è bloccato, w = 0 e il primo principio si accorcia:'],
 ['f', 'ΔU = q_v', [['q_v', 'calore scambiato a volume costante']]],
 ['idea', 'La bomba calorimetrica misura <b>direttamente ΔU</b>. Il calore, che di solito dipende dal percorso, qui coincide con una funzione di stato perché il percorso è fissato.'],
 ['int', 'Per un <b>gas ideale</b> l’energia interna dipende solo dalla temperatura, perché tra le particelle non ci sono attrazioni da pagare. Quindi a T costante ΔU = 0 e q = −w. Tienilo: è la base dell’espansione isoterma nella dispensa 16.'],
 ['err', 'Scrivere q e w senza segno e poi «aggiustare» la formula. Decidi i segni <b>prima</b>, poi somma e basta: la formula ha sempre il più.'],
 ['ricorda', ['Il primo principio, con i segni.', 'Perché ΔU non dipende dal percorso ma q e w sì.', 'Perché in una bomba calorimetrica q = ΔU.', 'Quanto vale ΔU per un gas ideale a temperatura costante.']],
 ['prova', [
  ['Un sistema cede 80 J di calore e riceve 30 J di lavoro. ΔU?', 'q = −80, w = +30, quindi ΔU = −80 + 30 = −50 J.'],
  ['Gas ideale, espansione isoterma, w = −400 J. Quanto vale q?', 'A T costante ΔU = 0, quindi q = +400 J: tutto il calore assorbito esce come lavoro.'],
  ['Un sistema isolato può cambiare energia interna?', 'No: q = 0 e w = 0, quindi ΔU = 0.']]]
] },

'd15-5': { domanda: 'Perché scaldare un gas costa di più se lo lasci libero di espandersi?', pezzi: [
 ['h', 'Una spesa in più'],
 ['p', 'Scalda un gas in un recipiente rigido: tutto il calore finisce in temperatura. Scaldalo in un cilindro con il pistone libero: mentre si scalda si allarga e <b>spinge</b>. Quel lavoro lo paghi tu con altro calore.'],
 ['fig', figRiscaldamento(), 'Stesso aumento di temperatura. A pressione costante c’è un pezzo di spesa in più.'],
 ['p', 'Quindi per i gas q_p > q_v, e allora c_p > c_v. Per solidi e liquidi il volume cambia pochissimo: la differenza di solito si trascura.'],
 ['h', 'Nasce l’entalpia'],
 ['p', 'Quasi tutte le reazioni si fanno in un becher aperto, a pressione costante. Lì il calore non è ΔU, perché c’è anche il lavoro. Servirebbe una grandezza che tenga già conto della spinta. Costruiamola.'],
 ['passi', 'Da ΔU a ΔH (slide 18)', [
  ['ΔU = q_p + w = q_p − PΔV', 'primo principio a pressione costante'],
  ['q_p = ΔU + PΔV', 'isolo il calore'],
  ['q_p = Δ(U + PV)', 'P è costante, entra nel Δ'],
  ['H = U + PV', 'do un nome alla parentesi: <b>entalpia</b>']]],
 ['f', 'q_p = ΔH', [['H', 'entalpia, H = U + PV: funzione di stato'], ['q_p', 'calore scambiato a pressione costante']]],
 ['idea', 'Due calori, due funzioni di stato: a <b>volume</b> costante q = ΔU, a <b>pressione</b> costante q = ΔH. Se nella domanda leggi «bomba calorimetrica» pensa ΔU, se leggi «becher» o «pressione atmosferica» pensa ΔH.'],
 ['h', 'Il segno di ΔH'],
 ['ul', ['ΔH < 0: <b>esotermica</b>, cede calore. CO + ½O₂ → CO₂ ha ΔH = −283 kJ.', 'ΔH > 0: <b>endotermica</b>, assorbe calore. La stessa reazione al contrario ha ΔH = +283 kJ.']],
 ['p', 'Nella slide 21 c’è un esperimento famoso: idrossido di bario e nitrato di ammonio, mescolati, assorbono così tanto calore che congelano l’acqua sotto la beuta e il blocchetto di legno resta attaccato.'],
 ['h', 'ΔH va con l’equazione scritta'],
 ['p', 'Il valore di ΔH si riferisce ai coefficienti che vedi. Se li raddoppi, raddoppia anche lui. Sono come le dosi di una ricetta (slide 22):'],
 ['tab', ['Reazione', 'ΔH', 'Riferito a'], [['N₂ + 3H₂ → 2NH₃', '−92,1 kJ', '1 mol di N₂'], ['⅓N₂ + H₂ → ⅔NH₃', '−92,1/3 = −30,7 kJ', '1 mol di H₂'], ['½N₂ + 3/2 H₂ → NH₃', '−92,1/2 = −46,05 kJ', '1 mol di NH₃']]],
 ['p', 'Conta anche lo <b>stato fisico</b>: H₂ + ½O₂ dà −242 kJ se l’acqua esce come vapore, −286 se esce liquida. I 44 kJ in più sono il calore che il vapore cede condensando.'],
 ['h', 'Quanto è grande la differenza tra c_p e c_v'],
 ['passi', 'Per un gas ideale (slide 19)', [
  ['ΔH = ΔU + nRΔT', 'perché PV = nRT, e cambia solo T'],
  [fr('ΔH', 'ΔT') + ' = ' + fr('ΔU', 'ΔT') + ' + nR', 'divido per ΔT'],
  ['C_p = C_v + nR', 'a sinistra C_p, a destra C_v'],
  ['c_p = c_v + R', 'per una mole']]],
 ['es', 'inventato per questa pagina', 'Scaldi 2,00 mol di elio di 100 K. Quanto calore serve a volume costante, e quanto a pressione costante? (c_v = 12,47 J/(mol·K))', [
  '<b>A volume costante.</b> q_v = 2,00 · 12,47 · 100 = 2494 J.',
  '<b>Trovo c_p.</b> 12,47 + 8,314 = 20,78 J/(mol·K).',
  '<b>A pressione costante.</b> q_p = 2,00 · 20,784 · 100 = 4157 J.',
  '<b>La differenza</b> è il lavoro di espansione: nRΔT = 2,00 · 8,314 · 100 = 1663 J.'],
  '2494 J contro 4157 J: il pistone si mangia 1663 J.'],
 ['err', 'Leggere «entalpia» come «calore contenuto». Il calore non è contenuto: ΔH è uguale al calore <b>solo</b> a pressione costante e se l’unico lavoro è quello di espansione.'],
 ['err', 'Usare il ΔH di una reazione senza guardare i coefficienti. Se il ΔH è dato per 2 mol di NH₃ e tu ne hai 1, va dimezzato.'],
 ['ricorda', ['Perché c_p è maggiore di c_v per i gas, a parole.', 'La definizione di H e perché è comoda.', 'Quale calore misura ΔU e quale ΔH.', 'Che cosa succede a ΔH se inverti o raddoppi la reazione.']],
 ['prova', [
  ['2CO + O₂ → 2CO₂: quanto vale ΔH?', 'Il doppio di −283: −2 · 283 = −566 kJ.'],
  ['Il ghiaccio che fonde: ΔH positivo o negativo?', 'Positivo: per fondere deve assorbire calore.'],
  ['Perché per un pezzo di ferro nessuno distingue c_p da c_v?', 'Perché scaldandosi si dilata pochissimo: il lavoro contro l’atmosfera è trascurabile.']]]
] },

'd15-6': { domanda: 'La bomba calorimetrica ti dà ΔU, ma le tabelle vogliono ΔH. Come passi dall’uno all’altro?', pezzi: [
 ['h', 'La differenza è solo la spinta dei gas'],
 ['p', 'H e U differiscono per PV. Quando una reazione avviene, PV cambia sul serio solo se cambia la quantità di <b>gas</b>: una mole di gas a 25 °C occupa più di 24 litri, una di liquido qualche decina di millilitri. Quindi liquidi e solidi si ignorano.'],
 ['passi', 'Da ΔH = ΔU + Δ(PV) (slide 25)', [
  ['ΔH = ΔU + Δ(PV)', 'dalla definizione H = U + PV'],
  ['Δ(PV) = Δ(nRT)', 'i gas si comportano da ideali'],
  ['Δ(nRT) = RT · Δn_g', 'T è la stessa prima e dopo: cambia solo n']]],
 ['f', 'ΔH = ΔU + RT · Δn_g', [['Δn_g', 'moli di <b>gas</b> dei prodotti meno moli di <b>gas</b> dei reagenti'], ['R', '8,314 J/(mol·K): il termine esce in <b>joule</b>'], ['T', 'in kelvin']]],
 ['fig', T.svg(330, 164, 'Sintesi dell’ammoniaca: da 4 moli di gas a 2 moli di gas, il volume si dimezza e l’atmosfera spinge.', s(80, 18, '4 mol di gas', { a: 'middle', b: 1 }) + s(256, 18, '2 mol di gas', { a: 'middle', b: 1 }) + '<path d="M24 30V136H136V30M200 30V136H312V30" fill="none" stroke="var(--tx)" stroke-width="2"/>' + T.riq(25, 34, 110, 8, { f: C.mu, r: 0 }) + T.riq(201, 84, 110, 8, { f: C.mu, r: 0 }) + T.palla(46, 62, 9, C.p) + T.palla(80, 72, 9, C.d) + T.palla(112, 60, 9, C.d) + T.palla(60, 106, 9, C.d) + T.palla(232, 114, 9, C.s) + T.palla(280, 112, 9, C.s) + T.freccia(146, 86, 190, 86) + T.freccia(256, 36, 256, 80, C.rv) + s(264, 60, 'P', { c: C.rv, b: 1 }) + s(80, 156, 'N_2 + 3H_2', { a: 'middle' }) + s(256, 156, '2NH_3', { a: 'middle' })), 'Meno gas alla fine: l’atmosfera spinge il pistone e fa lavoro sul sistema.'],
 ['idea', 'Leggi il segno così. Se i gas <b>aumentano</b>, il sistema spende energia per farsi spazio: ΔU è più basso di ΔH. Se <b>diminuiscono</b>, l’atmosfera gliene regala: ΔU è più alto.'],
 ['es', 'sintesi dell’ammoniaca', 'N₂(g) + 3H₂(g) → 2NH₃(g) ha ΔH = −92,1 kJ a 25 °C. Quanto vale ΔU?', [
  '<b>Conto le moli di gas.</b> Δn_g = 2 − (1 + 3) = −2.',
  '<b>Il termine correttivo.</b> RTΔn_g = 8,314 · 298,15 · (−2) = −4958 J = −4,96 kJ.',
  '<b>Giro la formula.</b> ΔU = ΔH − RTΔn_g = −92,1 + 4,96 = −87,1 kJ.'],
  'ΔU = −87,1 kJ: il sistema cede 92,1 kJ di calore, ma ne riprende quasi 5 dall’atmosfera che lo schiaccia.'],
 ['es', 'dalla bomba alla tabella', 'H₂(g) + ½O₂(g) → H₂O(l): in una bomba a 25 °C misuri ΔU = −282,11 kJ. Quanto vale ΔH?', [
  '<b>Solo i gas.</b> L’acqua è liquida, non conta: Δn_g = 0 − 1,5 = −1,5.',
  '<b>Correzione.</b> 8,314 · 298,15 · (−1,5) = −3718 J = −3,72 kJ.',
  '<b>Sommo.</b> ΔH = −282,11 − 3,72 = −285,83 kJ.'],
  'ΔH = −285,83 kJ, proprio il valore della tabella della prof.'],
 ['h', 'Quando sono uguali'],
 ['ul', ['Se le moli di gas non cambiano: C + O₂ → CO₂ ha Δn_g = 1 − 1 = 0.', 'Se non ci sono gas: tutto in soluzione o tra solidi.', 'E comunque la differenza è piccola: circa 2,5 kJ per ogni mole di gas, contro centinaia di kJ della reazione.']],
 ['err', 'Contare anche l’acqua liquida o i solidi in Δn_g. Guarda sempre le etichette (g), (l), (s): qui decidono il risultato.'],
 ['err', 'Sommare joule e chilojoule. RTΔn_g esce in J, ΔH è quasi sempre in kJ: dividi per 1000 <b>prima</b> di sommare. Se viene un ΔU assurdo, quasi sempre è questo.'],
 ['ricorda', ['La formula e chi conta in Δn_g.', 'Perché liquidi e solidi si ignorano.', 'Quando ΔH e ΔU coincidono.', 'Che valore ha RT a 25 °C, in kJ/mol (circa).']],
 ['prova', [
  ['CaCO₃(s) → CaO(s) + CO₂(g): è più grande ΔH o ΔU?', 'ΔH. Δn_g = +1, quindi ΔH = ΔU + 2,48 kJ.'],
  ['CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l): Δn_g?', '1 − 3 = −2: l’acqua è liquida e non si conta.'],
  ['E se l’acqua fosse vapore?', 'Δn_g = 3 − 3 = 0: ΔH e ΔU sarebbero uguali.']]]
] },

'd15-7': { domanda: 'Come fai a sapere quanto calore dà il metano senza accendere il fornello?', pezzi: [
 ['h', 'Serve uno zero comune'],
 ['p', 'L’entalpia assoluta di una sostanza non si conosce. Ma nemmeno l’altezza di una montagna ha senso da sola: si misura <b>dal livello del mare</b>, scelto per convenzione. Il livello del mare della chimica sono gli <b>elementi nella loro forma più stabile</b>: per loro si scrive zero.'],
 ['h', 'Stato standard'],
 ['ul', ['<b>Gas</b>: puro, ideale, a 1 atm.', '<b>Liquidi e solidi</b>: puri, a 1 atm.', '<b>Soluti</b>: concentrazione 1 M, a 1 atm.', '<b>Temperatura</b>: non fa parte della definizione. Si sceglie, e quasi sempre è 25 °C, cioè 298,15 K.']],
 ['p', 'Il cerchietto ° in ΔH° vuol dire «tutti in stato standard».'],
 ['h', 'Entalpia standard di formazione'],
 ['p', '<b>ΔH°_f</b> è il ΔH° della reazione che forma <b>1 mole</b> del composto <b>dagli elementi</b> nella loro forma stabile. Per l’acqua liquida: H₂(g) + ½O₂(g) → H₂O(l), ΔH°_f = −285,83 kJ/mol. Quel mezzo ossigeno c’è apposta: serve per avere una mole di acqua giusta giusta.'],
 ['p', 'Per un elemento già nella forma stabile la reazione è «da sé stesso a sé stesso»: ΔH°_f = 0. Vale per O₂(g), H₂(g), N₂(g), C grafite, Fe(s). Non vale per O₃ o per il diamante.'],
 ['h', 'La formula che si usa sempre'],
 ['fig', figFormazione(), 'Le altezze di reagenti e prodotti sono misurate dallo stesso livello. Il salto della reazione è la differenza.'],
 ['f', 'ΔH°_{reaz} = Σ n · ΔH°_f (prodotti) − Σ n · ΔH°_f (reagenti)', [['n', 'il coefficiente nell’equazione bilanciata'], ['ΔH°_f', 'dalla tabella, con la fase giusta']]],
 ['idea', 'Prodotti meno reagenti, come sempre: <b>dove arrivi meno da dove parti</b>. Funziona perché puoi immaginare di smontare i reagenti in elementi e rimontarli come prodotti: H è una funzione di stato, la strada inventata va bene.'],
 ['es', 'slide 31', 'Quanto calore dà la combustione di 1 m³ di CH₄ a 1 atm e 25 °C? (ΔH°_f in kJ/mol: CH₄ −74,9; CO₂ −394; H₂O(l) −286)', [
  '<b>Bilancio.</b> CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l).',
  '<b>Prodotti.</b> −394 + 2 · (−286) = −966 kJ.',
  '<b>Reagenti.</b> −74,9 + 2 · 0 = −74,9 kJ. L’ossigeno è un elemento: zero.',
  '<b>Differenza.</b> ΔH° = −966 − (−74,9) = −891,1 kJ per mole di CH₄.',
  '<b>Quante moli in 1 m³.</b> 1 m³ sono 1000 L: n = ' + fr('1 · 1000', '0,082 · 298,15') + ' = 40,90 mol.',
  '<b>Calore totale.</b> −891,1 · 40,90 = −36446 kJ, cioè −3,64 · 10⁴ kJ.'],
  'Circa 36 400 kJ ceduti: un metro cubo di gas porta da 20 a 100 °C più di 100 litri d’acqua.'],
 ['slide', 'Il risultato della slide è −3,642 · 10⁴: con i suoi stessi numeri viene −3,645 · 10⁴. È solo un arrotondamento. Inoltre −394 e −286 sono i valori −393,5 e −285,83 arrotondati: nei compiti usa quelli del testo.'],
 ['h', 'Leggere il segno di ΔH°_f'],
 ['p', 'Molto negativo vuol dire: formandosi ha ceduto tanta energia, ora sta «in basso» rispetto agli elementi. Al₂O₃ è a −1669,8, NaCl a −411. Se invece è positivo, come NO a +90,37, il composto sta <b>più in alto</b> dei suoi elementi.'],
 ['err', 'Dimenticare i coefficienti. ΔH°_f è per mole: con 2H₂O va moltiplicato per 2.'],
 ['err', 'Prendere la riga sbagliata: H₂O(g) −241,8 e H₂O(l) −285,9 sono due righe diverse. La fase la decide il testo.'],
 ['err', 'Chiamare «formazione» la reazione CO + ½O₂ → CO₂. Il CO non è un elemento: quel ΔH non è un ΔH°_f.'],
 ['ricorda', ['Che cosa vuol dire stato standard per gas, liquidi e soluti.', 'La definizione di ΔH°_f: quante moli, da che cosa.', 'Per chi vale zero.', 'Prodotti meno reagenti, con i coefficienti.']],
 ['prova', [
  ['Scrivi la reazione di formazione del metano.', 'C(grafite) + 2H₂(g) → CH₄(g). Una mole di prodotto, solo elementi a sinistra.'],
  ['ΔH°_f di O₂(g) e di O₃(g): uguali?', 'No. O₂ è la forma stabile, zero. O₃ è positivo.'],
  ['CaCO₃(s) → CaO(s) + CO₂(g) con ΔH°_f −1206,9; −635,5; −393,5 kJ/mol. ΔH°?', '(−635,5 − 393,5) − (−1206,9) = 177,9 kJ. Positivo: per cuocere il calcare serve calore.']]]
] },

'd15-8': { domanda: 'Il carbonio brucia sempre un po’ fino a CO₂: come misuri il calore di C + ½O₂ → CO?', pezzi: [
 ['h', 'Se non puoi misurarla, costruiscila'],
 ['p', 'Direttamente non puoi: appena si forma CO, una parte continua a bruciare. Però puoi misurare bene due altre reazioni, C → CO₂ e CO → CO₂. Combinandole ottieni quella che ti manca.'],
 ['p', 'Funziona perché <b>H è una funzione di stato</b>: da C a CO₂ il dislivello è lo stesso, sia in un salto solo sia passando per il pianerottolo del CO.'],
 ['fig', figHess(), 'Due strade tra gli stessi due piani: −110,5 e −283,0 insieme fanno −393,5.'],
 ['p', '<b>Legge di Hess</b>: se sommi delle reazioni, sommi anche i loro ΔH.'],
 ['h', 'Tre mosse permesse'],
 ['tab', ['Che cosa fai alla reazione', 'Che cosa succede a ΔH'], [['la giri al contrario', 'cambia segno'], ['la moltiplichi per un numero', 'si moltiplica per lo stesso numero'], ['la sommi a un’altra', 'si somma']]],
 ['es', 'slide 23–24', 'Dati: C + O₂ → CO₂, ΔH_1 = −393,5 kJ; CO + ½O₂ → CO₂, ΔH = −283,0 kJ. Trova ΔH di C + ½O₂ → CO.', [
  '<b>Che cosa voglio.</b> C a sinistra, CO a destra.',
  '<b>La prima va bene così</b>: C è già a sinistra. ΔH_1 = −393,5 kJ.',
  '<b>La seconda la giro</b>: il CO deve finire a destra. CO₂ → CO + ½O₂, ΔH_2 = +283,0 kJ.',
  '<b>Sommo e cancello.</b> CO₂ sta da tutte e due le parti: via. O₂ a sinistra e ½O₂ a destra: resta ½O₂ a sinistra.',
  '<b>ΔH.</b> −393,5 + 283,0 = −110,5 kJ.'],
  'ΔH = −110,5 kJ, senza averla mai fatta avvenire.'],
 ['h', 'Come non perdersi'],
 ['p', 'Il metodo che non sbaglia: scrivi in alto la reazione che vuoi. Poi per ogni specie che compare <b>in una sola</b> delle reazioni date, chiediti due cose.'],
 ['ul', ['È dalla <b>parte</b> giusta? Se no, gira la reazione.', 'È nella <b>quantità</b> giusta? Se no, moltiplica.', 'Alla fine somma tutto e controlla che le specie di troppo si cancellino. Se una non si cancella, hai sbagliato un passaggio.']],
 ['es', 'classico da esame: formazione dalle combustioni', 'Trova ΔH°_f di CH₄ sapendo i ΔH° di combustione: C −393,5; H₂ −285,8; CH₄ −890,4 kJ/mol (acqua liquida).', [
  '<b>Obiettivo.</b> C + 2H₂ → CH₄.',
  '<b>C a sinistra, uno:</b> C + O₂ → CO₂ resta com’è: −393,5 kJ.',
  '<b>H₂ a sinistra, due:</b> la moltiplico per 2: 2 · (−285,8) = −571,6 kJ.',
  '<b>CH₄ a destra:</b> giro la combustione: CO₂ + 2H₂O → CH₄ + 2O₂, +890,4 kJ.',
  '<b>Controllo.</b> CO₂, 2H₂O e 2O₂ si cancellano: resta l’obiettivo.',
  '<b>Somma.</b> −393,5 − 571,6 + 890,4 = −74,7 kJ.'],
  'ΔH°_f = −74,7 kJ/mol, in accordo con i −74,85 della tabella.'],
 ['idea', 'Con le <b>combustioni</b> la formula si rovescia: ΔH° = Σ combustioni dei <b>reagenti</b> − Σ combustioni dei <b>prodotti</b>. Non è una nuova legge: è il conto di prima, dove i prodotti si girano.'],
 ['int', 'Anche la formula «prodotti meno reagenti» con i ΔH°_f è la legge di Hess: stai girando le formazioni dei reagenti e sommando quelle dei prodotti.'],
 ['err', 'Girare la reazione e lasciare il segno di ΔH. Oppure moltiplicare i coefficienti e non ΔH. Le due cose vanno sempre insieme.'],
 ['err', 'Mescolare «formazioni» e «combustioni» nella stessa formula. Leggi che cosa ti danno: se compare la parola combustione, reagenti meno prodotti, oppure usa il metodo delle mosse che va bene sempre.'],
 ['ricorda', ['L’enunciato di Hess e perché è vero.', 'Le tre mosse, con l’effetto su ΔH.', 'Il controllo finale: che cosa deve sparire.', 'Perché con le combustioni la formula è al contrario.']],
 ['prova', [
  ['A → B ha ΔH = +50 kJ, B → C ha ΔH = −120 kJ. Quanto vale A → C? E C → A?', '50 − 120 = −70 kJ. Al contrario +70 kJ.'],
  ['Hess vale anche per q in generale?', 'No, solo per funzioni di stato. Per il calore vale quando coincide con ΔH o ΔU, cioè a P o a V costante.'],
  ['Perché misurare le combustioni è comodo?', 'Perché quasi tutto brucia in modo completo e veloce, quindi il calore si misura bene.']]]
] },

'd15-9': { domanda: 'Le tabelle sono a 25 °C, ma nel tuo forno ci sono 400 °C. Il ΔH è ancora buono?', pezzi: [
 ['h', 'Quasi sempre sì, e si capisce perché'],
 ['p', 'Scaldando, l’entalpia sale per i reagenti <b>e</b> per i prodotti. Se salgono della stessa quantità, la differenza resta uguale. ΔH cambia solo se i due salgono in modo <b>diverso</b>, cioè se hanno capacità termiche diverse.'],
 ['fig', T.grafico({ titolo: 'Reazione esotermica', alt: 'Entalpia di reagenti e prodotti in funzione della temperatura: due rette quasi parallele, la distanza tra loro è ΔH.', x: [0, 10, 'T'], y: [0, 10, 'H'], tx: [[2, '298 K'], [8, 'T']], curve: [{ f: function (x) { return 6.4 + 0.24 * x; }, c: C.p }, { f: function (x) { return 1.4 + 0.12 * x; }, c: C.d }], seg: [[2, 6.88, 2, 1.64, C.s, 1], [8, 8.32, 8, 2.36, C.s, 1]], testi: [[4.4, 8.3, 'reagenti', { c: C.p }], [4.4, 0.7, 'prodotti', { c: C.d }], [2.2, 4.2, 'ΔH(298)', { c: C.s }], [6.2, 5.2, 'ΔH(T)', { c: C.s }]] }), 'Se le due rette fossero parallele, ΔH non cambierebbe mai. Qui i reagenti salgono di più e il salto si allarga.'],
 ['h', 'La legge di Kirchhoff'],
 ['f', 'ΔH°(T) = ΔH°(298,15) + (T − 298,15) · ΔC_p', [['ΔC_p', 'capacità termiche dei prodotti meno quelle dei reagenti, con i coefficienti'], ['T', 'la temperatura che ti interessa, in kelvin']]],
 ['p', 'È una strada in tre tappe tra gli stessi due stati: raffreddo i reagenti fino a 25 °C, faccio la reazione lì (ΔH° della tabella), riscaldo i prodotti. H è funzione di stato, quindi il totale è giusto.'],
 ['f', 'ΔC_p = Σ n · c_p (prodotti) − Σ n · c_p (reagenti)', [['c_p', 'capacità molare a pressione costante, in J/(mol·K)']]],
 ['es', 'inventato, con valori di tabella arrotondati', 'H₂(g) + ½O₂(g) → H₂O(g): ΔH°(298,15) = −241,8 kJ. Quanto vale a 398,15 K? (c_p in J/(mol·K): H₂ 28,8; O₂ 29,4; H₂O(g) 33,6)', [
  '<b>ΔC_p.</b> 33,6 − 28,8 − 0,5 · 29,4 = −9,9 J/K.',
  '<b>Salto di temperatura.</b> 398,15 − 298,15 = 100 K.',
  '<b>Correzione.</b> 100 · (−9,9) = −990 J = −0,99 kJ.',
  '<b>Sommo.</b> −241,8 − 0,99 = −242,8 kJ.'],
  '−242,8 kJ: cento gradi in più spostano il risultato dello 0,4%.'],
 ['idea', 'Per questo la prof scrive che ΔH «dipende solo debolmente dalla temperatura». Negli esercizi con ΔG a temperature diverse (dispensa 16) si tiene ΔH° costante, e adesso sai perché è lecito.'],
 ['h', 'Quando non puoi farlo'],
 ['ul', ['Se il salto di temperatura è di molte centinaia di gradi.', 'Se in mezzo c’è un <b>passaggio di stato</b>: a 25 °C l’acqua è liquida, a 200 °C è vapore. Lì devi aggiungere anche il calore di vaporizzazione, che è grande.']],
 ['int', 'La formula suppone che le c_p siano costanti nell’intervallo. In realtà crescono un po’ con T; per intervalli piccoli non conta.'],
 ['err', 'Sommare ΔH in kJ con la correzione in J. Se scrivi −241,8 − 990 ottieni un numero senza senso: prima dividi per 1000.'],
 ['err', 'Pensare che ΔC_p si riferisca a una sola sostanza. È una <b>differenza</b>, prodotti meno reagenti, e può essere negativa.'],
 ['ricorda', ['Perché ΔH cambia poco con la temperatura.', 'La formula di Kirchhoff e che cosa vuol dire ΔC_p.', 'Quando l’approssimazione «ΔH costante» non va bene.']],
 ['prova', [
  ['Se ΔC_p = 0, quanto vale ΔH° a 500 K?', 'Quanto a 298,15 K: le due rette sono parallele.'],
  ['Reazione endotermica con ΔC_p > 0: scaldando ΔH sale o scende?', 'Sale: la correzione è positiva, la reazione diventa ancora più endotermica.'],
  ['Perché c_p e non c_v?', 'Perché stiamo parlando di entalpia, cioè di calore a pressione costante.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
