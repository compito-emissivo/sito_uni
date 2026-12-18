/* Dati del Blocco 4 di Chimica: stati di aggregazione e gas (dispense 10, 11, 12, 13).
 * Fonte: 00.APPUNTI_chimica_LATEX.pdf p. 127–171 (pagine = numerazione degli appunti); costanti di van der Waals ed
 * esercizio della docente controllati sulle slide 10–11 del file 13. Le risposte dei quesiti sono calcolate o ragionate
 * e coperte da tests/dati_b4_test.js; i problemi hanno la correzione numerica nello strumento "Compito con correzione"
 * (materie/chimica/b4/compito.js, risultati verificati in tests/compito_b4_test.js). */
(function () {
'use strict';
var V = [], Q = {}, TX = {};
function voce(id, label, pg, typ, u) { V.push({ id: id, label: label, pg: pg, typ: typ, u: u }); }
function ra(k, u, t) { voce('b4-RA' + k, 'Recupero attivo – domanda ' + k, 'p. 155–156 (numero = ordine sulla pagina)', 'ra', u); TX['b4-RA' + k] = { t: t }; }
function q(n, pg, u, t, o, a, f) { var id = 'b4-Q4.' + n; voce(id, 'Q4.' + n, pg, 'q', u); Q[id] = { t: t, o: o, a: a, f: f || null }; }
function pr(n, sub, pg, u, t) { // un sottopunto per voce, testo completo in ogni voce
 (sub.length ? sub : ['']).forEach(function (s, i) {
  var id = 'b4-P4.' + n + s; voce(id, 'P4.' + n + (s ? ' ' + s + ')' : ''), pg, 'p', u[i] || u[0]); TX[id] = { t: t };
 });
}
function d(n, pg, u, t) { var id = 'b4-D4.' + n; voce(id, 'D4.' + n, pg, 'd', u); TX[id] = { t: t }; }
function ex(id, label, pg, u, t, o, a, f) { voce(id, label, pg, 'ex', u); if (o) Q[id] = { t: t, o: o, a: a, f: f || null }; else TX[id] = { t: t }; }

/* ---------- recupero attivo (p. 155–156) ---------- */
ra(1, 'd10-1', 'Descrivi solido, liquido e gas con il confronto tra Ec e |Ep| e dì che cosa ne segue per forma, volume e comprimibilità.');
ra(2, 'd10-2', 'Per ciascun passaggio di stato indica il verso del calore e il segno di ΔH.');
ra(3, 'd10-3', 'Su un diagramma P–T, in che cosa si distinguono punto triplo, punto critico e regione supercritica?');
ra(4, 'd11-2', 'Quali variabili restano costanti in una trasformazione isoterma, isobara e isocora? Quale legge ne segue in ciascun caso e perché la temperatura deve essere in kelvin?');
ra(5, 'd11-3', 'Quando vale 22,4 L/mol? Come lo verifichi con PV = nRT?');
ra(6, 'd11-4', 'Che cosa significa pressione parziale? Come la ricavi dalla frazione molare?');
ra(7, 'd10-4', 'Perché la curva solido–liquido dell\'acqua ha pendenza negativa? Ragiona sui segni di ΔH e ΔV nell\'equazione di Clapeyron.');
ra(8, 'd12-2', 'Che cosa misura la temperatura secondo il modello cinetico? Perché due gas alla stessa temperatura hanno velocità diverse?');
ra(9, 'd13-2', 'Quali due ipotesi del gas ideale cadono nei gas reali, e quale termine dell\'equazione di van der Waals corregge ciascuna?');
ra(10, 'd13-3', 'Perché l\'elio ha una temperatura critica molto più bassa dell\'acqua? Collega la risposta alle interazioni intermolecolari.');
ra(11, 'd11-1', 'Elenca le conversioni da fare prima di usare R quando i dati sono in mL, mmHg e °C.');
ra(12, 'd11-2', 'Correggi l\'errore: "A volume costante, se la temperatura in °C raddoppia, la pressione raddoppia." Individua l\'errore e riscrivi correttamente.');
ra(13, 'd10-1', 'Dal blocco 2: in che modo le interazioni intermolecolari spiegano le differenze di punto di ebollizione tra sostanze di massa simile?');
ra(14, 'd11-1', 'Dal blocco 3: descrivi come inserisci PV = nRT in un problema di stechiometria in cui un gas è prodotto o consumato.');

/* ---------- pretest (p. 158–164) ---------- */
q(1, 'p. 158 · tratto da appelli 07/06, 12/01 e 19/07/2024', 'd13-4', 'La tensione (o pressione) di vapore di un liquido puro:',
 ['a) è una costante, indipendente dal volume e dalla temperatura', 'b) cambia al variare della temperatura', 'c) cambia al variare del volume del recipiente', 'd) dipende dal numero di moli di liquido', 'e) corrisponde alla pressione al punto triplo'], 1);
q(2, 'p. 158 · tratto da appello 19/07/2024', 'd13-4', 'La pressione di vapore di una sostanza pura:',
 ['a) dipende solo dalla temperatura', 'b) dipende dal volume del recipiente', 'c) è definibile solo per i liquidi', 'd) è la pressione alla quale avviene la condensazione', 'e) nessuna delle risposte precedenti'], 0,
 'la d) è incompleta: un vapore condensa quando la sua pressione raggiunge la tensione di vapore, ma solo a una data temperatura; la proprietà che definisce la tensione di vapore è la dipendenza dalla sola T (a). La c) è falsa: anche i solidi hanno una tensione di vapore (sublimazione)');
q(3, 'p. 159 · tratto da appello 07/06/2024', 'd11-1', 'Affinché un gas possa essere considerato ideale è necessario che:',
 ['a) le particelle del gas abbiano bassa energia cinetica', 'b) il gas sia monoatomico', 'c) il volume delle particelle sia trascurabile rispetto a quello del recipiente', 'd) la temperatura sia più bassa della temperatura critica', 'e) nessuna delle risposte precedenti'], 2);
q(4, 'p. 159 · tratto da appelli 13/09, 28/06, 31/01/2024 e 12/01/2024 (fila C)', 'd13-3', 'La liquefazione isoterma di un gas:',
 ['a) può avvenire a qualunque temperatura purché con sufficiente pressione', 'b) non può avvenire perché occorre sempre raffreddare', 'c) può avvenire solo al di sotto della temperatura critica', 'd) può avvenire solo al di sotto della temperatura del punto triplo', 'e) nessuna delle risposte precedenti'], 2);
q(5, 'p. 159 · tratto da appello 16/11/2024', 'd13-2', 'La pressione esercitata da un gas reale è:',
 ['a) maggiore di quella esercitata dal gas ideale', 'b) minore di quella esercitata dal gas ideale', 'c) uguale a quella esercitata dal gas ideale', 'd) maggiore o minore di quella prodotta dal gas ideale a seconda della temperatura', 'e) nessuna delle risposte precedenti'], 3,
 'a pari n e V, con van der Waals P − P_id = nRT·nb/[V(V − nb)] − an²/V²: il primo termine (volume proprio) cresce con T, il secondo (attrazioni) no. A bassa T prevalgono le attrazioni (P minore), ad alta T il volume proprio (P maggiore). Lo vedi nel Laboratorio dei gas');
q(6, 'p. 159 · tratto da appello 19/07/2024', 'd13-3', 'La temperatura critica:',
 ['a) è tanto più alta quanto più il gas è ideale', 'b) è la temperatura alla quale avviene la liquefazione di un gas', 'c) esiste solo per sostanze polari', 'd) non è definibile per i gas monoatomici', 'e) nessuna delle risposte precedenti'], 4,
 'Tc è la temperatura sopra la quale il gas non si liquefa per sola compressione: un gas "più ideale" (attrazioni deboli, come He) ha Tc più BASSA, quindi la a) è falsa; la liquefazione avviene a qualunque T sotto Tc, quindi la b) è falsa');
q(7, 'p. 160 · costruito', 'd11-3', '5,6 L di un gas ideale a condizioni normali contengono:', ['a) 0,10 mol', 'b) 0,25 mol', 'c) 0,50 mol', 'd) 1,0 mol', 'e) 5,6 mol'], 1);
q(8, 'p. 160 · costruito', 'd11-3', 'Una mole di gas ideale a 25 °C e 1,00 atm occupa circa:', ['a) 20,4 L', 'b) 22,4 L', 'c) 24,5 L', 'd) 25,4 L', 'e) 27,3 L'], 2);
q(9, 'p. 160 · costruito', 'd11-1', 'Una pressione di 570 mmHg corrisponde, in atmosfere, a circa:', ['a) 0,570', 'b) 0,750', 'c) 1,33', 'd) 7,50', 'e) 433'], 1);
q(10, 'p. 160 · costruito', 'd11-2', 'Un recipiente rigido contiene un gas a 15 °C e 2,00 atm. Scaldato a 75 °C, la pressione diventa circa:', ['a) 1,66 atm', 'b) 2,00 atm', 'c) 2,42 atm', 'd) 4,00 atm', 'e) 10,0 atm'], 2);
q(11, 'p. 161 · costruito', 'd11-2', 'Un gas a pressione costante viene scaldato da 27 °C a 327 °C. Il suo volume:', ['a) si dimezza', 'b) resta invariato', 'c) raddoppia', 'd) aumenta di un fattore 12', 'e) aumenta di un fattore 4'], 2);
q(12, 'p. 161 · costruito', 'd11-1', '0,10 mol di gas ideale sono contenute in 2,0 L a 27 °C. La pressione è circa:', ['a) 0,0123 atm', 'b) 0,041 atm', 'c) 1,23 atm', 'd) 3,3 atm', 'e) 12,3 atm'], 2);
q(13, 'p. 161 · costruito', 'd11-4', 'Una miscela contiene 0,40 mol di N₂ e 0,10 mol di O₂; la pressione totale è 2,5 atm. La pressione parziale di O₂ è:', ['a) 0,10 atm', 'b) 0,20 atm', 'c) 0,50 atm', 'd) 2,0 atm', 'e) 2,5 atm'], 2);
q(14, 'p. 162 · costruito', 'd11-3', 'Alle stesse T e P, quale fra questi gas ha la densità maggiore?', ['a) H₂', 'b) He', 'c) CH₄', 'd) N₂', 'e) CO₂'], 4);
q(15, 'p. 162 · costruito', 'd12-2', 'Alla stessa temperatura, He (M = 4 g/mol) e Ar (M = 40 g/mol) hanno:',
 ['a) la stessa energia cinetica media per molecola e velocità quadratiche medie diverse', 'b) energia cinetica media diversa e la stessa velocità quadratica media', 'c) la stessa velocità quadratica media e la stessa energia cinetica media', 'd) energia cinetica media maggiore per Ar, perché più pesante', 'e) energia cinetica media nulla'], 0);
q(16, 'p. 162 · costruito', 'd12-3', 'Alla stessa temperatura, il rapporto fra la velocità quadratica media di H₂ (2,0 g/mol) e quella di O₂ (32 g/mol) è:', ['a) 1/4', 'b) 2', 'c) 4', 'd) 8', 'e) 16'], 2);
q(17, 'p. 162 · costruito', 'd13-2', 'Nell\'equazione di van der Waals, il termine a n²/V² tiene conto:',
 ['a) del volume proprio delle molecole', 'b) delle attrazioni fra le molecole, che riducono la pressione misurata', 'c) della temperatura critica del gas', 'd) dell\'energia cinetica delle molecole', 'e) degli urti elastici contro le pareti'], 1);
q(18, 'p. 163 · costruito', 'd13-2', 'Fra i seguenti gas, quello con la costante a di van der Waals maggiore è presumibilmente:', ['a) He', 'b) H₂', 'c) N₂', 'd) CH₄', 'e) NH₃'], 4,
 'dalla tabella della slide (file 13, p. 10): He 0,034; H₂ 0,244; N₂ 1,39; CH₄ 2,25; NH₃ 4,17 L²·atm/mol²');
q(19, 'p. 163 · costruito', 'd10-4', 'Per la fusione di una sostanza si ha ΔH_fus > 0 e ΔV_fus > 0 (il solido è più denso del liquido). Nel diagramma P–T la curva solido–liquido ha pendenza:',
 ['a) negativa; aumentando P la temperatura di fusione diminuisce', 'b) positiva; aumentando P la temperatura di fusione aumenta', 'c) nulla', 'd) positiva; aumentando P la temperatura di fusione diminuisce', 'e) non si può dire'], 1);
q(20, 'p. 163 · costruito', 'd10-3', 'Un fluido si trova a T > Tc e P > Pc. Si può affermare che:', ['a) è un liquido', 'b) è un solido', 'c) è un gas ideale', 'd) è supercritico: non si distinguono più liquido e vapore', 'e) coesistono tre fasi'], 3);
q(21, 'p. 163 · costruito', 'd13-4', 'In alta montagna l\'acqua bolle a una temperatura inferiore a 100 °C perché:',
 ['a) l\'acqua è più pura', 'b) la pressione esterna è minore e la tensione di vapore la raggiunge a temperatura più bassa', 'c) la temperatura critica dell\'acqua diminuisce con la quota', 'd) il calore latente di vaporizzazione è nullo', 'e) le molecole di acqua sono più leggere'], 1);
q(22, 'p. 164 · costruito', 'd13-4', 'Riportando ln P_vap in funzione di 1/T per un liquido si ottiene (approssimativamente) una retta di pendenza:', ['a) +ΔH_vap·R', 'b) −ΔH_vap/R', 'c) +R/ΔH_vap', 'd) −R·T', 'e) ΔH_vap·T'], 1);

/* ---------- compito (p. 164–169) ---------- */
pr(1, [], 'p. 164 · tratto da appello 31/01/2024, problema 3 (con blocco 1)', ['d11-3'],
 'Problema 4.1 – Formula del freon. Un campione di gas freon contiene il 9,92% di carbonio, il 58,68% di cloro ed il 31,4% di fluoro (percentuali in peso). Sapendo che 25,0 g del gas occupano un volume di 4,63 litri a c.n., determinare la formula empirica e quella molecolare del freon.');
pr(2, [], 'p. 165 · tratto da appello 12/01/2024, problema 4 (con blocco 3)', ['d11-1'],
 'Problema 4.2 – Purezza di un solfato. Una quantità pari a 4,92 g di solfato(VI) di ammonio, impuro per la presenza di sostanze inerti, viene trattata con una soluzione acida di K₂Cr₂O₇. Si ottengono, fra i prodotti, 0,45 litri di azoto misurati a 18 °C e 720 torr. Calcolare il grado di purezza del solfato di ammonio, esprimendolo come percentuale in peso.');
pr(3, ['a', 'b', 'c'], 'p. 165 · costruito', ['d11-1', 'd11-1', 'd11-3'],
 'Problema 4.3 – Massa molare da una misura. Un pallone da 250 mL contiene 0,612 g di un gas incognito a 20,0 °C e 740 mmHg. a) Calcolare la massa molare del gas. b) Calcolare la densità del gas, in g/L, nelle condizioni del pallone e a condizioni normali. c) Dire se il gas è più o meno denso dell\'aria nelle condizioni del pallone (massa molare media dell\'aria 29 g/mol) e che cosa ne consegue per un recipiente aperto.');
pr(4, ['a', 'b', 'c'], 'p. 166 · costruito', ['d11-1', 'd11-1', 'd11-4'],
 'Problema 4.4 – Gas prodotto da una reazione, con limitante. Si fanno reagire 5,00 g di carbonato di calcio con 100 mL di una soluzione 0,200 M di acido cloridrico: CaCO₃(s) + 2 HCl(aq) → CaCl₂(aq) + CO₂(g) + H₂O(l). a) Individuare il reagente limitante e calcolare le moli di CO₂ prodotte. b) Calcolare il volume di CO₂ a 25 °C e 745 mmHg, supponendo di raccoglierla secca. c) Se il gas viene invece raccolto sull\'acqua a 25 °C (tensione di vapore dell\'acqua a 25 °C: 23,8 mmHg) con la stessa pressione totale di 745 mmHg, calcolare la pressione parziale della CO₂ e il volume totale occupato dalla miscela.');
pr(5, ['a', 'b', 'c'], 'p. 166 · costruito', ['d11-3', 'd11-4', 'd11-3'],
 'Problema 4.5 – Combustione di un gas a T e P costanti. Si fanno reagire 2,0 L di propano (C₃H₈) con 20 L di ossigeno, misurati nelle stesse condizioni di T e P. La combustione è completa; a fine reazione l\'acqua è liquida e il volume viene riportato alle condizioni iniziali. a) Scrivere la reazione bilanciata e individuare il reagente limitante. b) Calcolare il volume della miscela gassosa finale e la sua composizione in frazioni molari. c) Spiegare perché per i volumi di gas nelle stesse condizioni si può ragionare direttamente con i coefficienti stechiometrici.');
pr(6, ['a', 'b', 'c'], 'p. 167 · costruito', ['d11-4', 'd12-3', 'd12-2'],
 'Problema 4.6 – Miscela di due gas: pressioni e velocità. Un recipiente rigido da 10,0 L contiene 2,0 g di H₂ e 8,0 g di He a 27 °C. a) Calcolare le pressioni parziali e la pressione totale, in atm. b) Calcolare la velocità quadratica media di ciascun gas, in m/s. c) Confrontare le energie cinetiche medie per molecola dei due gas e motivare il risultato.');
pr(7, ['a', 'b', 'c'], 'p. 168 · costruito', ['d13-2', 'd13-2', 'd13-2'],
 'Problema 4.7 – Gas reale e gas ideale. Si considerano 2,00 mol di CO₂ in un recipiente da 5,00 L a 300 K. Per la CO₂: a = 3,59 L²·atm·mol⁻², b = 0,0427 L·mol⁻¹. a) Calcolare la pressione con l\'equazione dei gas ideali e con l\'equazione di van der Waals. b) Calcolare la differenza percentuale e spiegare il segno con il significato dei due termini correttivi. c) Dire se la differenza aumenterebbe o diminuirebbe portando il gas a 450 K con lo stesso volume, motivando.');
pr(8, ['a', 'b', 'c'], 'p. 168 · costruito', ['d13-4', 'd13-4', 'd13-4'],
 'Problema 4.8 – Tensione di vapore. Un liquido ha entalpia di vaporizzazione ΔH_vap = 33,0 kJ/mol, supposta costante, e una temperatura di ebollizione normale di 80,0 °C. a) Calcolare la tensione di vapore a 50,0 °C, in mmHg. b) Calcolare a quale temperatura la tensione di vapore vale 300 mmHg. c) Elencare le ipotesi sulle quali si basa l\'equazione usata.');
pr(9, ['a', 'b', 'c'], 'p. 169 · costruito', ['d12-3', 'd12-3', 'd12-3'],
 'Problema 4.9 – Diffusione di un gas incognito. Un gas incognito diffonde con una velocità pari a 0,354 volte quella dell\'idrogeno (M = 2,016 g/mol) nelle stesse condizioni. a) Calcolare la massa molare del gas incognito. b) Calcolare la sua velocità quadratica media a 100 °C. c) Spiegare perché la legge di Graham, applicata a due gas alla stessa T, equivale a un confronto fra le loro masse molari.');
pr(10, ['a', 'b', 'c', 'd'], 'p. 169 · costruito', ['d10-3', 'd10-3', 'd10-3', 'd10-4'],
 'Problema 4.10 – Lettura del diagramma P–T della CO₂. Per la CO₂ il punto triplo è a −56,6 °C e 5,11 atm; il punto critico a 31,0 °C e 72,8 atm. Il solido è più denso del liquido. a) In quale stato si trova la CO₂ a 25 °C e 1 atm? E a −80 °C e 1 atm? Che cosa succede riscaldando a 1 atm da −80 °C a 25 °C? b) Si comprime isotermicamente a 25 °C da 1 atm a 100 atm. Descrivere i passaggi di stato che si incontrano. c) Si comprime isotermicamente a 40 °C fino a 200 atm. Si incontra una transizione di fase? Giustificare. d) Dai segni di ΔH e ΔV ricavare la pendenza della curva solido–liquido e dire se la temperatura di fusione sale o scende aumentando P.');

/* ---------- domande aperte (p. 170–171) ---------- */
d(1, 'p. 170 · costruita', 'd10-1', 'Spiega con il confronto fra energia cinetica ed energia potenziale perché un solido ha forma e volume propri, un liquido ha solo volume proprio e un gas non ha né forma né volume propri. Perché durante un passaggio di stato la temperatura resta costante pur fornendo calore?');
d(2, 'p. 170 · costruita', 'd13-2', 'Quali ipotesi del modello cinetico dei gas ideali vengono meno ad alta pressione e a bassa temperatura? Collega ciascuna ipotesi a un termine dell\'equazione di van der Waals.');
d(3, 'p. 170 · costruita', 'd11-3', 'Perché a 0 °C e 1 atm una mole di qualsiasi gas ideale occupa 22,4 L, mentre a 25 °C no? Che cosa afferma esattamente il principio di Avogadro e a quali condizioni vale?');
d(4, 'p. 171 · costruita', 'd13-3', 'Distingui gas e vapore usando la temperatura critica. L\'azoto a temperatura ambiente è un gas o un vapore? E l\'acqua? Come collegheresti Tc alle forze intermolecolari del blocco 2?');
d(5, 'p. 171 · costruita', 'd13-4', 'Una pentola a pressione fa bollire l\'acqua a più di 100 °C. Spiega il fenomeno usando la tensione di vapore e il segno di dP/dT sulla curva liquido–vapore.');

/* ---------- esami reali non già presenti come Q/P ---------- */
ex('ex-T-31012024-7', 'Test 31/01/2024 n. 7', 'appello 31/01/2024 (variante di Q4.3)', 'd11-1', 'Un gas può essere considerato ideale:',
 ['a) quando la temperatura è molto più grande della temperatura critica', 'b) se le particelle hanno bassa energia cinetica', 'c) se il volume delle particelle è trascurabile rispetto al volume del recipiente', 'd) se è monoatomico', 'e) se le particelle sono polari'], null,
 'due opzioni sono condizioni parziali corrette: c) (volume proprio trascurabile, come in Q4.3) e a) (T molto sopra Tc rende trascurabili le attrazioni). Nessuna delle due da sola basta; la risposta attesa dalla docente non è nota');
ex('ex-T-16022024-9', 'Test 16/02/2024 n. 9', 'appello 16/02/2024 (con blocco 3)', 'd11-3', 'Il rapporto (a T e P costanti) tra volume gassoso finale e volume gassoso iniziale per la reazione: C(s) + O₂(g) → CO₂(g) è:',
 ['a) 0,5', 'b) 2/3', 'c) 1', 'd) 2', 'e) nessuna delle risposte precedenti'], 2,
 'a T e P costanti i volumi sono proporzionali alle moli di GAS: 1 mol O₂ → 1 mol CO₂ (il carbonio è solido e non conta)');
ex('ex-T-secondoappello-5', 'Secondo appello (senza data) n. 5', 'preso da un appello reale, senza data (foto "secondo appello pretest"; opzione d riletta sulla foto)', 'd11-4',
 'Una miscela gassosa contiene 8 moli di He, 1,5 moli di CO e 0,5 moli di CO₂ e la pressione totale P_T, la pressione parziale di CO₂ è:',
 ['a) P_T/3', 'b) P_T − (P_He + P_CO)', 'c) 0,5·P_T', 'd) 0,5/(8+0,5)·P_T', 'e) nessuna delle risposte precedenti'], 1,
 'per Dalton P_T = P_He + P_CO + P_CO₂, quindi b) è corretta; il valore è x·P_T = 0,5/10·P_T = 0,05·P_T, diverso da a), c) e d). I segni a penna sulla foto non sono stati usati');

SITO.blocco({
 materia: 'chimica', id: 'b4', n: 4,
 titolo: 'Blocco 4 – Stati di aggregazione e gas',
 atlante: ['AtlasB4'],
 nota: 'Pagine = numerazione degli appunti LaTeX. Il collegamento tra quesiti e slide è fatto per contenuto. I problemi del compito hanno la correzione numerica nella scheda Visuale → "Compito con correzione". Costanti come negli appunti: R = 0,08206 L·atm/(mol·K) = 8,314 J/(mol·K); T(K) = t(°C) + 273,15.',
 dispense: [
  { id: 'd10', nome: 'Dispensa 10 – Stati di aggregazione', nota: 'p. 129–134. Lacuna dichiarata negli appunti: diagrammi P–T delle slide 8, 11, 12 non verificati visivamente', unita: [
   { id: 'd10-1', nome: '1 · Solido, liquido, gas: Ec contro |Ep|', rif: 'p. 129 · slide 2, 5, 6' },
   { id: 'd10-2', nome: '2 · Trasformazioni fisiche e passaggi di stato', rif: 'p. 130 · slide 4, 7' },
   { id: 'd10-3', nome: '3 · Diagramma di stato P–T', rif: 'p. 131 · slide 8, 9' },
   { id: 'd10-4', nome: '4 · Equazione di Clapeyron e segni', rif: 'p. 131 · slide 10–12' }] },
  { id: 'd11', nome: 'Dispensa 11 – Gas ideali', nota: 'p. 135–140', unita: [
   { id: 'd11-1', nome: '1 · Il modello, PV = nRT, unità e R', rif: 'p. 135 · slide 2–6' },
   { id: 'd11-2', nome: '2 · Tre leggi semplici (isoterma, isobara, isocora)', rif: 'p. 136 · slide 7–9' },
   { id: 'd11-3', nome: '3 · Avogadro e volume molare', rif: 'p. 137 · slide 10' },
   { id: 'd11-4', nome: '4 · Miscele e legge di Dalton', rif: 'p. 137 · slide 12–13' }] },
  { id: 'd12', nome: 'Dispensa 12 – Teoria cinetica dei gas', nota: 'p. 141–146. Grafico di Maxwell della slide 10 non visto negli appunti: lo strumento lo ricostruisce dalla formula', unita: [
   { id: 'd12-1', nome: '1 · Il modello cinetico e l\'origine della pressione', rif: 'p. 141 · slide 2–5' },
   { id: 'd12-2', nome: '2 · Temperatura ed energia cinetica media', rif: 'p. 142 · slide 5' },
   { id: 'd12-3', nome: '3 · Velocità quadratica media e legge di Graham', rif: 'p. 143 · slide 6–8' },
   { id: 'd12-4', nome: '4 · Distribuzione delle velocità di Maxwell', rif: 'p. 144 · slide 9–10' }] },
  { id: 'd13', nome: 'Dispensa 13 – Gas reali', nota: 'p. 147–153. Tabella di van der Waals ed esercizio della slide 11 controllati sulle slide', unita: [
   { id: 'd13-1', nome: '1 · Quando il gas non è ideale: fattore z', rif: 'p. 147 · slide 2–7' },
   { id: 'd13-2', nome: '2 · Equazione di van der Waals', rif: 'p. 148 · slide 8–11' },
   { id: 'd13-3', nome: '3 · Liquefazione, punto critico, gas e vapore', rif: 'p. 150 · slide 12, 16–17' },
   { id: 'd13-4', nome: '4 · Tensione di vapore e Clausius–Clapeyron', rif: 'p. 151 · slide 13–15' }] }
 ],
 voci: V, quesiti: Q, testi: TX
});
})();
