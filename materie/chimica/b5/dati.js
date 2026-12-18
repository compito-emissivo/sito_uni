/* Dati del Blocco 5 di Chimica: soluzioni, termodinamica ed energia libera (dispense 14, 15, 16).
 * Fonte: 00.APPUNTI_chimica_LATEX.pdf p. 172–221 (pagine = numerazione degli appunti); esercizio 1 dell'Esercitazione 4
 * controllato sull'originale (dati ΔHf°: −74,9; −394; −286 kJ/mol). Le risposte dei quesiti sono calcolate o ragionate e
 * coperte da tests/dati_b5_test.js; i problemi hanno la correzione numerica nello strumento "Compito con correzione"
 * (motore in materie/chimica/b4/compito.js, problemi in materie/chimica/b5/problemi.js). */
(function () {
'use strict';
var V = [], Q = {}, TX = {};
function voce(id, label, pg, typ, u) { V.push({ id: id, label: label, pg: pg, typ: typ, u: u }); }
function ra(k, u, t) { voce('b5-RA' + k, 'Recupero attivo – domanda ' + k, 'p. 205 (numero = ordine sulla pagina)', 'ra', u); TX['b5-RA' + k] = { t: t }; }
function q(n, pg, u, t, o, a, f) { var id = 'b5-Q5.' + n; voce(id, 'Q5.' + n, pg, 'q', u); Q[id] = { t: t, o: o, a: a, f: f || null }; }
function pr(n, sub, pg, u, t) {
 (sub.length ? sub : ['']).forEach(function (s, i) {
  var id = 'b5-P5.' + n + s; voce(id, 'P5.' + n + (s ? ' ' + s + ')' : ''), pg, 'p', u[i] || u[0]); TX[id] = { t: t };
 });
}
function d(n, pg, u, t) { var id = 'b5-D5.' + n; voce(id, 'D5.' + n, pg, 'd', u); TX[id] = { t: t }; }
function ex(id, label, pg, u, t, o, a, f) { voce(id, label, pg, 'ex', u); if (o) Q[id] = { t: t, o: o, a: a, f: f || null }; else TX[id] = { t: t }; }

/* ---------- recupero attivo (p. 205) ---------- */
ra(1, 'd14-1', 'Distingui molarità, molalità e frazione molare. Quale dipende dalla temperatura e perché?');
ra(2, 'd14-2', 'Che cosa afferma la legge di Raoult? Che cosa cambia in una soluzione non ideale?');
ra(3, 'd14-6', 'Elenca le quattro proprietà colligative, che cosa hanno in comune e come entra il fattore di van \'t Hoff.');
ra(4, 'd14-7', 'Che cos\'è la pressione osmotica? In che verso si muove il solvente?');
ra(5, 'd15-1', 'Distingui sistema aperto, chiuso e isolato, e funzione di stato da grandezza che non lo è. Fai un esempio per ciascuno.');
ra(6, 'd15-2', 'Quale convenzione di segno usi per q e w? Come entrano nel primo principio?');
ra(7, 'd15-5', 'Qual è la differenza tra ΔU e ΔH? Quando ΔH coincide con il calore scambiato?');
ra(8, 'd15-8', 'Descrivi come usi la legge di Hess per ottenere ΔH di una reazione obiettivo a partire da altre reazioni. Che cosa succede a ΔH se inverti o moltiplichi una reazione?');
ra(9, 'd16-2', 'Che cosa dice il secondo principio? Che segno ha ΔS per un\'espansione di un gas?');
ra(10, 'd16-5', 'Nei quattro casi di segno di ΔH e ΔS, quando una reazione è spontanea? Quando esiste una temperatura di inversione?');
ra(11, 'd16-5', 'Correggi l\'errore: "Se ΔH > 0, la trasformazione non può avvenire da sola." Individua l\'errore usando ΔG = ΔH − TΔS.');
ra(12, 'd14-2', 'Dal blocco 2: in una soluzione ideale, quali interazioni assumi uguali tra loro? Come si lega alle interazioni intermolecolari?');
ra(13, 'd14-3', 'Dal blocco 4: che cosa hanno in comune un gas ideale e una soluzione ideale come modelli, e in che condizioni smettono di funzionare?');

/* ---------- pretest (p. 207–211) ---------- */
var CASI = ['a) Sì, sempre, perché ΔH < 0', 'b) No, mai, perché ΔS < 0', 'c) Sì, ma solo ad alta temperatura', 'd) Sì, ma solo a bassa temperatura', 'e) nessuna delle risposte precedenti'];
q(1, 'p. 207 · tratto da appelli 13/09, 28/06 e 31/01/2024', 'd16-5', 'Una reazione chimica con ΔH < 0 e ΔS < 0 può essere spontanea?', CASI, 3);
q(2, 'p. 207 · tratto da appello 16/11/2024', 'd15-5', 'La variazione di entalpia in una trasformazione di un sistema termochimico:',
 ['a) è il calore scambiato a pressione costante dal sistema con l\'ambiente', 'b) è il calore scambiato a volume costante dal sistema con l\'ambiente', 'c) è una misura dell\'energia interna del sistema', 'd) dipende dal fatto che la trasformazione sia reversibile o irreversibile', 'e) nessuna delle risposte precedenti'], 0);
q(3, 'p. 208 · tratto da appello 28/06/2024', 'd15-7', 'Lo stato standard per un liquido puro è quello di:',
 ['a) liquido puro a 25 °C', 'b) soluzione a C = 1 M', 'c) liquido puro a 25 °C e 1 atm', 'd) soluzione a C = 1 M e 1 atm', 'e) liquido puro a 1 atm'], 4,
 'lo stato standard fissa pressione (1 atm) e purezza, NON la temperatura: 25 °C è solo la temperatura a cui si tabulano di solito i dati (slide 26–27 della dispensa 15). Per questo la c) è un tranello');
q(4, 'p. 208 · tratto da appello 16/11/2024', 'd14-6', 'In riferimento a una soluzione acquosa, un elettrolita forte:',
 ['a) può essere solo un acido o una base', 'b) è una sostanza che si scioglie senza modificare la forma della molecola', 'c) è una sostanza la cui solubilità è praticamente infinita', 'd) è una sostanza che si scioglie dissociandosi completamente in ioni', 'e) nessuna delle risposte precedenti'], 3);
q(5, 'p. 208 · costruito', 'd14-1', 'Si sciolgono 18 g di glucosio (M = 180 g/mol) in 500 g di acqua. La molalità è:', ['a) 0,036 m', 'b) 0,10 m', 'c) 0,18 m', 'd) 0,20 m', 'e) 2,0 m'], 3);
q(6, 'p. 208 · costruito', 'd14-1', 'Una soluzione contiene 1 mol di etanolo e 3 mol di acqua. La frazione molare dell\'etanolo è:', ['a) 0,020', 'b) 0,25', 'c) 0,33', 'd) 0,50', 'e) 0,75'], 1);
q(7, 'p. 209 · costruito', 'd14-4', 'Aggiungendo un soluto non volatile a un solvente puro a temperatura costante, la tensione di vapore del solvente:',
 ['a) aumenta, perché aumenta il numero di particelle', 'b) resta invariata', 'c) diminuisce, perché diminuisce la frazione molare del solvente', 'd) diventa uguale a quella del soluto', 'e) diminuisce solo se il soluto è un elettrolita'], 2);
q(8, 'p. 209 · costruito', 'd14-6', 'Quale delle seguenti soluzioni acquose 0,10 molali (dissociazione completa) ha la temperatura di ebollizione più alta?', ['a) glucosio', 'b) etanolo', 'c) NaCl', 'd) CaCl₂', 'e) saccarosio'], 3,
 'contano le particelle: i = 1 per glucosio e saccarosio, 2 per NaCl, 3 per CaCl₂. L\'etanolo è anche volatile: comunque non dà ioni');
q(9, 'p. 209 · costruito', 'd14-7', 'Due soluzioni acquose di concentrazione diversa sono separate da una membrana semipermeabile. Il solvente passa:',
 ['a) dalla soluzione più concentrata a quella meno concentrata', 'b) dalla soluzione meno concentrata a quella più concentrata', 'c) in entrambe le direzioni, in quantità uguale, solo se T è elevata', 'd) solo se il soluto è un elettrolita forte', 'e) in nessun caso, perché la membrana è semipermeabile'], 1);
q(10, 'p. 210 · costruito', 'd14-5', 'Una soluzione acquosa 0,50 molale di un soluto non elettrolita (Kcr = 1,86 K·kg/mol) congela a:', ['a) −0,93 °C', 'b) −0,27 °C', 'c) +0,93 °C', 'd) −1,86 °C', 'e) −3,72 °C'], 0);
q(11, 'p. 210 · costruito', 'd15-7', 'Quale delle seguenti sostanze ha entalpia standard di formazione nulla a 25 °C e 1 atm?', ['a) O₃(g)', 'b) C (diamante)', 'c) Hg(l)', 'd) H₂O(l)', 'e) Br₂(g)'], 2,
 'ΔHf° = 0 solo per gli elementi nella forma stabile a 25 °C e 1 atm: O₂ (non O₃), grafite (non diamante), Hg liquido, Br₂ LIQUIDO (non gas)');
q(12, 'p. 210 · costruito', 'd15-6', 'Per una reazione a pressione costante con Δn_gas > 0 a temperatura T, vale:', ['a) ΔH < ΔU', 'b) ΔH = ΔU', 'c) ΔH > ΔU', 'd) ΔH = ΔU/RT', 'e) il confronto dipende dal segno di ΔS'], 2);
q(13, 'p. 210 · costruito', 'd15-8', 'Sono noti ΔH(A → B) = −50 kJ e ΔH(B → C) = +20 kJ. Per la trasformazione A → C si ha:', ['a) −70 kJ', 'b) −30 kJ', 'c) +30 kJ', 'd) +70 kJ', 'e) non calcolabile senza ΔS'], 1);
q(14, 'p. 211 · costruito', 'd16-1', 'Quale dei seguenti processi ha ΔS > 0?', ['a) congelamento dell\'acqua', 'b) condensazione del vapore', 'c) 2 NO₂(g) → N₂O₄(g)', 'd) sublimazione del ghiaccio secco', 'e) CaO(s) + CO₂(g) → CaCO₃(s)'], 3);
q(15, 'p. 211 · costruito', 'd16-5', 'Una reazione ha ΔH > 0 e ΔS > 0. Essa è spontanea:', ['a) a qualunque temperatura', 'b) a nessuna temperatura', 'c) solo per T > ΔH/ΔS', 'd) solo per T < ΔH/ΔS', 'e) solo a pressione costante di 1 atm'], 2);
q(16, 'p. 211 · costruito', 'd16-6', 'Per l\'ebollizione dell\'acqua a 100 °C e 1 atm vale:', ['a) ΔG > 0', 'b) ΔG < 0', 'c) ΔG = 0', 'd) ΔS = 0', 'e) ΔH = 0'], 2);
q(17, 'p. 211 · costruito', 'd14-7', 'La pressione osmotica di una soluzione di non elettrolita di molarità c a temperatura T è data da:', ['a) π = cRT', 'b) π = c/(RT)', 'c) π = cR/T', 'd) π = Kcr·c', 'e) π = x_solvente·P°'], 0);

/* ---------- compito (p. 212–219) ---------- */
pr(1, [], 'p. 212 · tratto da appello 07/06/2024, problema 2 (con blocco 3)', ['d15-7'],
 'Problema 5.1 – Mg e ossido di ferro. Data la reazione (da bilanciare) Mg(s) + Fe₂O₃(s) → MgO(s) + Fe(s), calcolare la quantità in grammi di ferro ottenibile facendo reagire 1600 g di Fe₂O₃ con 750 g di Mg. Calcolare inoltre il calore sviluppato da tale reazione sapendo che ΔHf°(Fe₂O₃) = −824 kJ/mol e ΔHf°(MgO) = −601,2 kJ/mol.');
pr(2, [], 'p. 212 · tratto da appello 12/01/2024, problema 2 (con blocco 3)', ['d15-7'],
 'Problema 5.2 – Stessa reazione, altri dati. Stessa reazione del problema precedente, Mg(s) + Fe₂O₃(s) → MgO(s) + Fe(s) (da bilanciare), con 1800 g di Fe₂O₃ e 700 g di Mg, e stessi dati di entalpia (ΔHf°(Fe₂O₃) = −824 kJ/mol, ΔHf°(MgO) = −601,2 kJ/mol). Calcolare il ferro ottenibile e il calore sviluppato. Confrontare l\'impostazione con quella del problema precedente: che cosa cambia nella scelta del reagente limitante?');
pr(3, [], 'p. 213 · tratto da appello 13/09/2024, problema 4', ['d15-8'],
 'Problema 5.3 – Entalpia da entalpie di combustione. Calcolare l\'entalpia standard della reazione (da bilanciare) C₂H₅OH(l) + O₂(g) → CH₃CHO(l) + H₂O(l) conoscendo le entalpie standard di combustione ΔHc°(C₂H₅OH(l)) = −326,7 kcal/mol e ΔHc°(CH₃CHO(l)) = −278,9 kcal/mol.');
pr(4, [], 'p. 213 · tratto da appello 28/06/2024, problema 3', ['d15-8'],
 'Problema 5.4 – Entalpia di formazione del glicerolo. Calcolare l\'entalpia standard di formazione a 25 °C del glicerolo (C₃H₈O₃) liquido, sapendo che l\'entalpia standard di combustione di C₃H₈O₃(l) è ΔHc° = −1655 kJ/mol, e che le entalpie standard di formazione di CO₂(g) e di H₂O(l) sono −394 kJ/mol e −286 kJ/mol.');
pr(5, [], 'p. 214 · tratto da appello 31/01/2024, problema 4', ['d15-8'],
 'Problema 5.5 – Entalpia di formazione del fruttosio. Per la reazione di combustione del fruttosio C₆H₁₂O₆(s) + 6 O₂(g) → 6 CO₂(g) + 6 H₂O(l) si ha ΔH° = −2826,7 kJ/mol. Sapendo che le entalpie di formazione di CO₂ e di H₂O sono −393,5 kJ/mol e −285,8 kJ/mol, calcolare l\'entalpia standard di formazione del fruttosio.');
pr(6, [], 'p. 214 · tratto da appello 16/02/2024, problema 4', ['d15-7'],
 'Problema 5.6 – Combustione di due gas a confronto. Sono noti ΔHf°(CO₂) = −394 kJ/mol, ΔHf°(H₂O) = −242 kJ/mol, ΔHf°(C₃H₈) = −103,85 kJ/mol, ΔHf°(CH₄) = −74,9 kJ/mol. Calcolare il volume a c.n. di CH₄ la cui combustione produce lo stesso calore sviluppato dalla combustione di 12,5 L (a c.n.) di C₃H₈.');
pr(7, [], 'p. 215 · tratto da appello 19/07/2024, problema 2', ['d14-2'],
 'Problema 5.7 – Legge di Raoult e massa molare. Una quantità pari a 80 g di acqua viene miscelata con 24,5 g di un liquido ignoto, miscibile con l\'acqua e la cui tensione di vapore vale 7,95 kPa a 25 °C. Sapendo che, alla stessa temperatura, la tensione di vapore dell\'acqua è 3,15 kPa e che la pressione di vapore della miscela è 3,95 kPa, calcolare il peso molecolare del liquido ignoto.');
pr(8, ['a', 'b', 'c'], 'p. 215 · adattato da Esercitazione 4, esercizio 1 (dati controllati sull\'originale)', ['d15-7', 'd15-7', 'd15-6'],
 'Problema 5.8 – Calore di combustione di un volume di gas. Si vuole calcolare il calore prodotto dalla combustione di 1,00 m³ di CH₄ a 1 atm e 25 °C. Si usano i valori ΔHf°(CH₄) = −74,9 kJ/mol, ΔHf°(CO₂) = −394 kJ/mol, ΔHf°(H₂O(l)) = −286 kJ/mol. a) Calcolare l\'entalpia di combustione per mole di CH₄. b) Calcolare le moli contenute in 1,00 m³ e il calore sviluppato. c) Calcolare la variazione di energia interna per mole, assumendo gas ideali e acqua liquida.');
pr(9, ['a', 'b', 'c'], 'p. 216 · costruito', ['d14-1', 'd14-5', 'd14-5'],
 'Problema 5.9 – Antigelo. Una miscela antigelo contiene il 25% in massa di glicole etilenico (C₂H₆O₂, M = 62,07 g/mol, non volatile, non elettrolita) e il 75% di acqua. a) Calcolare la molalità della soluzione. b) Calcolare la temperatura di congelamento e quella di ebollizione a 1 atm (Kcr = 1,86 K·kg/mol, Keb = 0,512 K·kg/mol). c) Spiegare perché le due proprietà dipendono solo dal numero di particelle e non dalla natura del soluto.');
pr(10, ['a', 'b', 'c'], 'p. 216 · costruito', ['d14-7', 'd14-7', 'd14-7'],
 'Problema 5.10 – Pressione osmotica. Una soluzione acquosa contiene 1,00 g di un polimero in 100 mL di soluzione e a 25 °C ha pressione osmotica di 2,50 mmHg. a) Calcolare la massa molare del polimero. b) Calcolare la molarità di una soluzione di NaCl (dissociazione completa) isotonica con una soluzione 0,30 M di glucosio. c) Spiegare perché la pressione osmotica è adatta a determinare masse molari elevate.');
pr(11, ['a', 'b', 'c'], 'p. 217 · costruito', ['d14-2', 'd14-2', 'd14-2'],
 'Problema 5.11 – Soluzione ideale di due liquidi. A 25 °C le tensioni di vapore dei liquidi puri sono 95,1 torr per il benzene (M = 78,11 g/mol) e 28,4 torr per il toluene (M = 92,14 g/mol). Si mescolano 39,0 g di benzene e 46,0 g di toluene (soluzione ideale). a) Calcolare le frazioni molari nel liquido e la pressione totale di vapore. b) Calcolare la composizione (frazioni molari) del vapore in equilibrio. c) Dire quale componente è più concentrato nel vapore rispetto al liquido e perché.');
pr(12, ['a', 'b', 'c'], 'p. 217 · costruito', ['d15-8', 'd15-7', 'd15-5'],
 'Problema 5.12 – Legge di Hess con dati "a gradini". Sono date, a 25 °C: N₂(g) + O₂(g) → 2 NO(g), ΔH₁ = +180,5 kJ; 2 NO(g) + O₂(g) → 2 NO₂(g), ΔH₂ = −114,1 kJ; 2 NO₂(g) → N₂O₄(g), ΔH₃ = −57,2 kJ. a) Calcolare ΔH per N₂ + 2 O₂ → 2 NO₂. b) Calcolare l\'entalpia standard di formazione di NO₂(g) e di N₂O₄(g). c) Dire quali di queste reazioni sono esotermiche e che cosa significa per l\'ambiente.');
pr(13, ['a', 'b', 'c'], 'p. 218 · costruito', ['d15-6', 'd15-4', 'd15-3'],
 'Problema 5.13 – Calore a volume costante e calorimetro. Per la combustione del benzene liquido C₆H₆(l) + 15/2 O₂(g) → 6 CO₂(g) + 3 H₂O(l) si ha ΔH° = −3267 kJ/mol a 25 °C. a) Calcolare ΔU per mole (gas ideali, volume del liquido trascurabile). b) Calcolare il calore scambiato in una bomba calorimetrica (volume costante) bruciando 2,00 g di benzene (M = 78,11 g/mol). c) Se il calorimetro ha capacità termica totale 10,0 kJ/K, calcolare l\'aumento di temperatura.');
pr(14, ['a', 'b', 'c'], 'p. 218 · costruito', ['d14-6', 'd14-4', 'd14-6'],
 'Problema 5.14 – Proprietà colligative con un elettrolita. Si sciolgono 1,00 g di CaCl₂ (M = 110,98 g/mol) in 200 g di acqua. Si supponga dissociazione completa. a) Calcolare la molalità delle particelle in soluzione e la temperatura di congelamento (Kcr = 1,86 K·kg/mol). b) Calcolare l\'abbassamento della tensione di vapore a 25 °C (P°(H₂O) = 23,8 mmHg). c) Spiegare perché per un elettrolita reale il valore misurato può essere minore di quello calcolato.');
pr(15, ['a', 'b', 'c', 'd'], 'p. 219 · costruito', ['d16-5', 'd16-5', 'd16-7', 'd16-4'],
 'Problema 5.15 – Spontaneità e temperatura di inversione. Per la decomposizione CaCO₃(s) → CaO(s) + CO₂(g) si hanno ΔH° = +178,3 kJ/mol e ΔS° = +160,5 J/(mol·K), supposti indipendenti da T. a) Calcolare ΔG° a 298 K e dire se la reazione è spontanea. b) Calcolare la temperatura oltre la quale diventa spontanea. c) Calcolare ΔG° a 1300 K. d) Spiegare il segno di ΔS° con la variazione del numero di moli di gas.');
pr(16, ['a', 'b', 'c'], 'p. 219 · costruito', ['d16-4', 'd16-7', 'd16-5'],
 'Problema 5.16 – Sintesi dell\'ammoniaca. Per N₂(g) + 3 H₂(g) → 2 NH₃(g) si hanno, a 25 °C, S°(N₂) = 191,6, S°(H₂) = 130,7, S°(NH₃) = 192,5 J/(mol·K) e ΔHf°(NH₃) = −46,1 kJ/mol. a) Calcolare ΔS° e ΔH° della reazione. b) Calcolare ΔG° a 298 K. c) Calcolare la temperatura alla quale ΔG° = 0 e dire come cambia la spontaneità sopra e sotto tale temperatura.');

/* ---------- domande aperte (p. 220–221) ---------- */
d(1, 'p. 220 · costruita', 'd15-8', 'Perché l\'entalpia è una funzione di stato e il calore no? Come usi questa proprietà per calcolare ΔH con la legge di Hess?');
d(2, 'p. 220 · costruita', 'd16-5', 'Spiega perché a ΔH > 0 e ΔS > 0 una reazione può diventare spontanea aumentando T. Che cosa significa ΔG = 0?');
d(3, 'p. 220 · costruita', 'd14-5', 'Perché sciogliere un soluto non volatile abbassa la tensione di vapore, innalza la temperatura di ebollizione e abbassa quella di congelamento? Usa il potenziale chimico o la frazione molare del solvente.');
d(4, 'p. 221 · costruita', 'd15-6', 'Qual è la differenza fra ΔH e ΔU? Quando coincidono?');
d(5, 'p. 221 · costruita', 'd16-1', 'Perché una reazione con ΔG < 0 può non avvenire visibilmente? Distingui spontaneità termodinamica e velocità.');

/* ---------- esami reali non già presenti come Q/P ---------- */
ex('ex-T-12012024B-7', 'Test 12/01/2024 fila B n. 7', 'appello 12/01/2024, fila B', 'd14-4', 'La fase vapore in equilibrio con una soluzione acquosa di NaCl:',
 ['a) contiene idrogeno e ossigeno gassosi', 'b) contiene molecole di NaCl gassose', 'c) è costituita solo da molecole d\'acqua', 'd) contiene ioni Na⁺ e Cl⁻', 'e) nessuna delle risposte precedenti'], 2,
 'NaCl è un soluto non volatile (P° ≈ 0): nel vapore c\'è solo il solvente');
ex('ex-T-12012024C-5', 'Test 12/01/2024 fila C n. 5', 'appello 12/01/2024, fila C', 'd14-5', 'Una soluzione ottenuta sciogliendo un soluto non volatile in acqua solidifica:',
 ['a) alla stessa temperatura dell\'acqua', 'b) a temperatura maggiore di quella dell\'acqua', 'c) a temperatura minore di quella dell\'acqua', 'd) a temperatura maggiore o minore a seconda del tipo di soluto', 'e) ad una temperatura più bassa di quella del punto triplo dell\'acqua'], 2);
ex('ex-T-12012024D-10', 'Test 12/01/2024 fila D n. 10', 'appello 12/01/2024, fila D', 'd14-5', 'Una soluzione, ottenuta dalla dissoluzione di un soluto non volatile, rispetto al solvente bolle:',
 ['a) a temperatura più bassa', 'b) alla stessa temperatura', 'c) a temperatura più alta', 'd) ad una temperatura più alta o più bassa a seconda del tipo di soluto', 'e) ad una temperatura più bassa di quella del punto triplo dell\'acqua'], 2);
ex('ex-T-secondoappello-10', 'Secondo appello (senza data) n. 10', 'preso da un appello reale, senza data (foto "secondo appello pretest"; opzioni rilette sulla foto)', 'd14-6',
 'Una soluzione acquosa ideale contiene 0,10 mol di CaCl₂ in 1,0 kg di acqua. Si assume dissociazione completa. Quale affermazione è corretta?',
 ['a) Abbassamento crioscopico pari a quello di soluzione 0,30 m di soluto non elettrolita', 'b) Il fattore di van \'t Hoff della soluzione è pari a 2', 'c) Pressione osmotica della soluzione è tripla rispetto a soluzione 0,10 m di NaCl', 'd) Abbassamento crioscopico inferiore a quello di una soluzione 0,10 m di glucosio', 'e) nessuna delle risposte precedenti'], 0,
 'CaCl₂ → Ca²⁺ + 2 Cl⁻: i = 3, molalità delle particelle 0,30 m (a vera). b) i = 3, non 2; c) rispetto a NaCl 0,10 m (i = 2) il rapporto è 3/2, non 3; d) è maggiore, non inferiore. I segni a penna sulla foto non sono stati usati');
ex('ex-C-30012026-4', 'Compito 30/01/2026 n. 4', 'appello 30/01/2026, problema 4 (foto "secondo appello test"); correzione nel Compito con correzione', 'd14-4',
 'Compito 30/01/2026, problema 4. Una soluzione acquosa viene preparata sciogliendo una certa quantità di NaCl, soluto non volatile, in 200 g di acqua. Alla temperatura considerata, la pressione di vapore della soluzione risulta pari a 4,548 torr, mentre la pressione di vapore dell\'acqua pura alla stessa temperatura è 4,620 torr. Assumendo che il NaCl sia completamente dissociato, determinare la massa (in grammi) di NaCl presente nella soluzione. Successivamente, si consideri l\'aggiunta alla stessa quantità di acqua pura di una massa, uguale a quella trovata, di CaCl₂, anch\'esso completamente dissociato. In questo caso, la pressione di vapore dell\'acqua risulterebbe più o meno ridotta rispetto al caso del NaCl? Motivare la risposta.');

SITO.blocco({
 materia: 'chimica', id: 'b5', n: 5,
 titolo: 'Blocco 5 – Soluzioni, termodinamica, energia libera',
 atlante: ['AtlasB5'],
 nota: 'Pagine = numerazione degli appunti LaTeX. I problemi del compito hanno la correzione numerica nella scheda Visuale → "Compito con correzione". Costanti come negli appunti: R = 8,314 J/(mol·K) = 0,08206 L·atm/(mol·K); 1 cal = 4,184 J; acqua Kcr = 1,86 e Keb = 0,512 K·kg/mol. Attenzione a J e kJ: ΔS in J/K, ΔH in kJ.',
 dispense: [
  { id: 'd14', nome: 'Dispensa 14 – Soluzioni e proprietà colligative', nota: 'p. 177–184. ATTENZIONE, errore nella slide 14 (ripreso negli appunti p. 180): 1000/18,016 = 55,5 mol, non 5,55. Con il conto giusto x(H₂O) = 55,5/(55,5 + 0,555) = 0,990 e P = 0,990·28,35 = 28,07 torr (non 25,77): 100 g di glucosio in 1 kg di acqua abbassano la tensione di vapore solo dell\'1 %', unita: [
   { id: 'd14-1', nome: '1 · Soluzioni e modi di esprimere la concentrazione', rif: 'p. 177 · slide 2–6' },
   { id: 'd14-2', nome: '2 · Soluzione ideale, Raoult, vapore e distillazione', rif: 'p. 178 · slide 7–12' },
   { id: 'd14-3', nome: '3 · Soluzioni non ideali', rif: 'p. 179 · slide 16–17' },
   { id: 'd14-4', nome: '4 · Soluto non volatile: abbassamento della tensione di vapore', rif: 'p. 179 · slide 13–14, 18, 22' },
   { id: 'd14-5', nome: '5 · Ebullioscopia e crioscopia', rif: 'p. 180 · slide 19–21, 28' },
   { id: 'd14-6', nome: '6 · Elettroliti e fattore di van \'t Hoff', rif: 'p. 182 · slide 23–27' },
   { id: 'd14-7', nome: '7 · Pressione osmotica', rif: 'p. 183 · slide 26' }] },
  { id: 'd15', nome: 'Dispensa 15 – Termodinamica e termochimica', nota: 'p. 185–193. Riserva degli appunti: la slide 15 (enunciato del primo principio) non è stata vista', unita: [
   { id: 'd15-1', nome: '1 · Sistema, ambiente, funzioni di stato', rif: 'p. 185 · slide 2–6' },
   { id: 'd15-2', nome: '2 · Lavoro e convenzione dei segni', rif: 'p. 185 · slide 7–9' },
   { id: 'd15-3', nome: '3 · Calore, capacità termica, calorimetria', rif: 'p. 186 · slide 10–13' },
   { id: 'd15-4', nome: '4 · Primo principio: ΔU = q + w', rif: 'p. 187 · slide 14–15, 17' },
   { id: 'd15-5', nome: '5 · Cv, Cp ed entalpia (ΔH = qp)', rif: 'p. 187 · slide 16, 18–22' },
   { id: 'd15-6', nome: '6 · ΔH e ΔU: ΔH = ΔU + RTΔn_g', rif: 'p. 189 · slide 25' },
   { id: 'd15-7', nome: '7 · Stati standard ed entalpie di formazione', rif: 'p. 189 · slide 26–31' },
   { id: 'd15-8', nome: '8 · Legge di Hess', rif: 'p. 191 · slide 23–24' },
   { id: 'd15-9', nome: '9 · ΔH a un\'altra temperatura (Kirchhoff)', rif: 'p. 192 · slide 32' }] },
  { id: 'd16', nome: 'Dispensa 16 – Entropia ed energia libera di Gibbs', nota: 'p. 194–202', unita: [
   { id: 'd16-1', nome: '1 · Spontaneità ed entropia (ΔS = q_rev/T)', rif: 'p. 194 · slide 2–8' },
   { id: 'd16-2', nome: '2 · Secondo principio: ΔS totale', rif: 'p. 196 · slide 6–7, 9, 24' },
   { id: 'd16-3', nome: '3 · Espansione reversibile e irreversibile', rif: 'p. 197 · slide 25–27' },
   { id: 'd16-4', nome: '4 · Terzo principio, S° e ΔS° di reazione', rif: 'p. 195 · slide 10–11, 17' },
   { id: 'd16-5', nome: '5 · Energia libera di Gibbs e i quattro casi', rif: 'p. 198 · slide 12–14, 18, 22–23' },
   { id: 'd16-6', nome: '6 · Transizioni di fase (ΔG = 0)', rif: 'p. 199 · slide 15–16' },
   { id: 'd16-7', nome: '7 · ΔG° di reazione e ΔG a temperature diverse', rif: 'p. 200 · slide 17–21' }] }
 ],
 voci: V, quesiti: Q, testi: TX
});
})();
