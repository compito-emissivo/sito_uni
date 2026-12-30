/* Teoria del Blocco 6 di algebra · settimana 9 (basi, dimensione, coordinate, isomorfismi). Fonti: note di D'Adderio p. 51-55, appunti di Edoardo p. 70-76. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figTre() {
 var d = function (x, n, t, c) { var o = [x + 34, 112], h = U.area([[x + 2, 130], [x + 76, 130], [x + 96, 42], [x + 22, 42]], C.mu, 0.1); h += U.fr(o, [o[0] + 44, o[1] - 10], C.p); if (n > 1) h += U.fr(o, [o[0] + 4, o[1] - 54], C.s); if (n > 2) h += U.fr(o, [o[0] + 40, o[1] - 50], C.d); return h + P(o[0], o[1], 4, C.tx) + s(x + 49, 156, t, { a: 'middle', c: c, b: 1 }) + s(x + 49, 28, n + (n > 1 ? ' vettori' : ' vettore'), { a: 'middle' }); };
 return T.svg(334, 168, 'In un piano: un vettore non genera, due non allineati sono una base, tre sono dipendenti.', d(4, 1, 'non genera', C.d) + d(116, 2, 'base', C.ok) + d(228, 3, 'dipendenti', C.d));
}
function figCompleta() {
 var b = function (y, t, c, w) { return T.riq(167 - w / 2, y, w, 34, { c: c, r: 8 }) + s(167, y + 22, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 212, 'Dagli indipendenti si aggiunge, dai generatori si toglie: in mezzo c’è la base.', b(10, 'X indipendente: pochi', C.p, 200) + b(88, 'B base', C.ok, 110) + b(166, 'Y generatori: troppi', C.s, 200) + F(167, 46, 167, 85, C.p) + F(167, 164, 167, 125, C.s) + s(178, 71, 'aggiungi', {}) + s(178, 149, 'togli', {}));
}
function figConta() {
 var x = function (n) { return 34 + n * 44; }, h = L(20, 84, 316, 84, C.mu, 0, 2), i; for (i = 0; i <= 6; i++) h += P(x(i), 84, i === 3 ? 8 : 5, i < 3 ? C.p : i === 3 ? C.ok : C.d) + (i === 3 ? '' : s(x(i), 108, i, { a: 'middle' }));
 return T.svg(334, 150, 'Numero di vettori in uno spazio di dimensione 3: con meno di 3 non si genera, con più di 3 c’è dipendenza, con 3 è possibile una base.', h + s(x(3), 112, 'd = 3', { a: 'middle', c: C.ok, b: 1 }) + s(x(1), 60, 'non genera', { a: 'middle', c: C.p, b: 1 }) + s(x(5), 60, 'dipendenti', { a: 'middle', c: C.d, b: 1 }) + s(x(3), 34, 'può essere una base', { a: 'middle', c: C.ok, b: 1 }) + L(x(3), 42, x(3), 72, C.ok, 1) + s(167, 142, 'numero di vettori in X', { a: 'middle' }));
}
function figGriglia() {
 var o = [92, 172], a = [44, -22], b = [-22, -22], q = function (h, k) { return [o[0] + a[0] * h + b[0] * k, o[1] + a[1] * h + b[1] * k]; }, h = '', i;
 for (i = 0; i <= 3; i++) h += U.li(q(-0.5, i), q(4, i), C.mu, 1, 1); for (i = 0; i <= 4; i++) h += U.li(q(i, -0.4), q(i, 3), C.mu, 1, 1);
 return T.svg(330, 206, 'Nella griglia storta si arriva a v con tre passi lungo il primo vettore e due lungo il secondo.', h + U.fr(q(0, 0), q(3, 0), C.p, 0) + U.fr(q(3, 0), q(3, 2), C.s, 0) + U.fr(q(0, 0), q(3, 2), C.ok) + P(q(1, 0)[0], q(1, 0)[1], 4, C.p) + P(q(2, 0)[0], q(2, 0)[1], 4, C.p) + P(q(3, 1)[0], q(3, 1)[1], 4, C.s) + P(o[0], o[1], 5, C.tx) + s(176, 152, '3 passi e₁', { c: C.p, b: 1 }) + s(218, 92, '2 passi e₂', { c: C.s, b: 1 }) + U.tx(q(3, 2), 0, -9, 'v', { a: 'middle', c: C.ok, b: 1 }) + s(8, 200, 'coordinate di v: (3, 2)', {}));
}
function figIso() {
 return T.svg(334, 186, 'Un isomorfismo abbina ogni vettore di V a una lista di numeri e si può percorrere nei due versi.', T.riq(6, 26, 132, 112, { c: C.p, r: 20 }) + T.riq(196, 26, 132, 112, { c: C.ok, r: 20 }) + s(72, 18, 'V', { a: 'middle', c: C.p, b: 1 }) + s(262, 18, 'R³', { a: 'middle', c: C.ok, b: 1 }) + s(72, 62, '2 − x + 5x²', { a: 'middle' }) + s(262, 62, '(2, −1, 5)', { a: 'middle' }) + s(72, 114, '1 + x²', { a: 'middle' }) + s(262, 114, '(1, 0, 1)', { a: 'middle' }) + F(140, 74, 192, 74, C.p) + F(192, 98, 140, 98, C.ok) + s(166, 66, 'A', { a: 'middle', b: 1 }) + s(166, 118, 'A⁻¹', { a: 'middle', b: 1 }) + s(167, 168, 'stessi conti, scrittura diversa', { a: 'middle' }));
}

SITO.teoria('algebra', 'b6', U.V({
'd9': { filo: 'Nel blocco precedente avevi due richieste separate: abbastanza vettori per generare tutto, e nessuno di troppo. Una base le soddisfa insieme. Da lì nasce la dimensione, il numero di vettori che serve, e nascono le coordinate, che trasformano qualsiasi spazio di dimensione d in una copia di R<sup>d</sup>.' },

'd9-1': { domanda: 'Qual è il gruppo di vettori «giusto»: abbastanza grande per costruire tutto, senza nemmeno un doppione?', pezzi: [
 ['p', 'Con pochi vettori non arrivi ovunque. Con troppi, qualcuno è ricavabile dagli altri. In mezzo c’è l’equilibrio che cerchi.'],
 ['f', 'X è una base di V se<br>X genera V e X è indipendente', [['genera', 'ogni v ∈ V è combinazione di X: <b>almeno</b> una ricetta'], ['indipendente', 'la ricetta è unica: <b>al più</b> una'], ['insieme', 'ogni vettore ha <b>esattamente una</b> ricetta']]],
 ['fig', figTre(), 'In un piano un vettore è poco, tre sono troppi. Due bastano, se non sono allineati.'],
 ['p', 'Le note arrivano alla base da tre strade e dimostrano che portano allo stesso posto.'],
 ['ul', ['<b>Generatori minimali</b>: X genera, ma appena togli un vettore non genera più.', '<b>Indipendenti massimali</b>: X è indipendente, ma appena aggiungi un vettore diventa dipendente.', '<b>Entrambe</b>: X genera ed è indipendente.']],
 ['passi', 'Perché le tre frasi dicono la stessa cosa', [['minimale ⟹ indipendente', 'se un x fosse combinazione degli altri potresti toglierlo e generare ancora: non sarebbe minimale'], ['genera e indipendente ⟹ massimale', 'un vettore aggiunto è già combinazione di X, quindi crea dipendenza'], ['massimale ⟹ genera', 'se v fosse fuori da ⟨X⟩ potresti aggiungerlo restando indipendente: non sarebbe massimale']]],
 ['p', 'L’ultimo passo usa un fatto che servirà spesso: aggiungendo a un insieme indipendente un vettore <b>fuori</b> dal suo ⟨X⟩, resta indipendente. In una combinazione nulla la dose del nuovo vettore deve essere 0, altrimenti lo ricaveresti dagli altri; e a quel punto sono 0 anche le altre.'],
 ['idea', 'Una base è un sistema di riferimento: i passi elementari con cui descrivi ogni spostamento, senza ambiguità.'],
 ['h', 'Come si controlla in R<sup>s</sup>'],
 ['p', 'Metti i vettori in colonna e riduci. Pivot in ogni riga: generano. Pivot in ogni colonna: indipendenti. Per avere entrambe le cose la matrice deve essere quadrata, con tutti i pivot. Quindi una base di R<sup>s</sup> ha esattamente s vettori.'],
 ['es', 'base di R³ (costruito)', 'X = {(1, 1, 1), (1, 2, 4), (0, 1, 1)} è una base di R³?', [
  ['[[1 1 0; 1 2 1; 1 4 1]]', 'vettori in colonna'],
  ['[[1 1 0; 0 1 1; 0 3 1]]', 'R₂ ← R₂ − R₁, R₃ ← R₃ − R₁'],
  ['[[1 1 0; 0 1 1; 0 0 −2]]', 'R₃ ← R₃ − 3R₂'],
  ['3 pivot', 'uno in ogni riga e uno in ogni colonna']],
  'Sì. Generano e sono indipendenti con un’unica riduzione.'],
 ['h', 'Basi di sottospazi'],
 ['p', 'Anche un piano per l’origine ha le sue basi, formate da vettori che stanno <b>nel piano</b>. Il metodo è già pronto: risolvi l’equazione e leggi i vettori davanti ai parametri.'],
 ['es', 'base di un piano (costruito)', 'Trova una base di W = {(x, y, z) | x − 2y + 3z = 0}.', [
  ['x = 2y − 3z', 'y e z libere'],
  ['(2y − 3z, y, z) = y(2, 1, 0) + z(−3, 0, 1)', 'separo i parametri'],
  ['⟨(2, 1, 0), (−3, 0, 1)⟩ = W', 'generano per costruzione'],
  ['y = 0, z = 0', 'se la combinazione è nulla, seconda e terza componente danno le dosi: indipendenti']],
  '{(2, 1, 0), (−3, 0, 1)} è una base di W. Non è una base di R³: due vettori non bastano.'],
 ['p', 'Le basi non sono uniche. Ogni coppia di vettori non allineati di quel piano va bene. In generale, per il nucleo di una matrice i vettori forniti da Gauss sono sempre una base.'],
 ['p', 'Per i polinomi, {1, x, x², x³, …} è una base infinita di R[x]. Fermandoti a x³ resta indipendente ma non genera: x⁵ è fuori.'],
 ['err', 'Dire «è una base» senza dire di che cosa. La stessa coppia può essere base di un piano e non di R³. E controlla che i vettori stiano nel sottospazio: due vettori indipendenti qualsiasi di R³ non sono una base di W se non soddisfano la sua equazione.'],
 ['ricorda', ['Base = genera + indipendente.', 'Equivale a generatori minimali e a indipendenti massimali.', 'Ogni vettore ha una e una sola scrittura nella base.', 'In R<sup>s</sup>: matrice quadrata con tutti i pivot.', 'Gauss fornisce una base del nucleo.']],
 ['prova', [['Una base può contenere il vettore nullo?', 'No: con 0 dentro l’insieme è dipendente.'], ['Se {v, w} è una base di un piano, lo è anche {v, v + w}?', 'Sì: w = (v + w) − v, quindi genera lo stesso piano, e i due non sono allineati.'], ['X è base di V e aggiungi un vettore. Che cosa si rompe?', 'L’indipendenza. Continua a generare.']]]
] },

'd9-2': { domanda: 'Se hai qualche vettore già scelto, puoi sempre arrivare a una base senza buttarlo?', pezzi: [
 ['p', 'Sì, a patto che i vettori scelti siano indipendenti. È il teorema di <b>completamento</b>. Le note lo enunciano senza dimostrazione e lo mettono alla base di tutta la teoria.'],
 ['f', 'X ⊆ Y, X indipendente ⟹<br>esiste B base di ⟨Y⟩ con X ⊆ B ⊆ Y', [['X', 'i vettori che vuoi <b>tenere</b>'], ['Y', 'il magazzino da cui puoi pescare'], ['B', 'contiene X e usa solo vettori di Y'], ['⟨Y⟩', 'se Y genera V, B è una base di V']]],
 ['fig', figCompleta(), 'Due direzioni opposte verso lo stesso obiettivo: aggiungere se sei indipendente, togliere se hai troppi generatori.'],
 ['p', 'I due casi estremi sono quelli che usi negli esercizi.'],
 ['ul', ['<b>Estrarre</b>: X = ∅. Da un insieme di generatori Y ricavi una base buttando i superflui.', '<b>Completare</b>: Y contiene X e la base canonica. Aggiungi a X i vettori che mancano.']],
 ['p', 'Con X = ∅ e Y = V ottieni anche che <b>ogni</b> spazio vettoriale ha una base.'],
 ['h', 'Un solo algoritmo'],
 ['p', 'Metti i vettori in colonna nell’ordine in cui preferisci tenerli e riduci a scalini. Le colonne con il pivot indicano quali vettori <b>originali</b> tenere.'],
 ['p', 'Funziona perché le mosse sulle righe non cambiano le relazioni fra le colonne: se la terza colonna era la somma delle prime due, lo è anche dopo ogni mossa. Nella matrice ridotta le relazioni si leggono a vista: una colonna senza pivot è combinazione delle colonne con pivot che la precedono.'],
 ['idea', 'Gauss legge i vettori da sinistra e per ciascuno chiede: porti una direzione nuova? Se sì, pivot. Se no, sei già coperto da chi viene prima.'],
 ['p', 'Ecco perché l’ordine conta. I vettori da salvare vanno messi per primi: se sono indipendenti prendono tutti un pivot.'],
 ['es', 'estrarre una base (costruito)', 'Y = {(1, 2, 1), (2, 4, 2), (0, 1, 1), (1, 3, 2)}. Trova una base di W = ⟨Y⟩ contenuta in Y.', [
  ['[[1 2 0 1; 2 4 1 3; 1 2 1 2]]', 'i quattro vettori in colonna'],
  ['[[1 2 0 1; 0 0 1 1; 0 0 1 1]]', 'R₂ ← R₂ − 2R₁, R₃ ← R₃ − R₁'],
  ['[[1 2 0 1; 0 0 1 1; 0 0 0 0]]', 'R₃ ← R₃ − R₂: pivot nelle colonne 1 e 3'],
  ['colonna 2 = 2 · colonna 1', 'infatti (2, 4, 2) = 2(1, 2, 1)'],
  ['colonna 4 = colonna 1 + colonna 3', 'infatti (1, 3, 2) = (1, 2, 1) + (0, 1, 1)']],
  'B = {(1, 2, 1), (0, 1, 1)}: primo e terzo vettore di Y. W è un piano.'],
 ['es', 'completare a una base di R³ (costruito)', 'Completa {(1, 2, 1), (0, 1, 1)} a una base di R³.', [
  ['[[1 0 1 0 0; 2 1 0 1 0; 1 1 0 0 1]]', 'prima i due da tenere, poi e₁, e₂, e₃'],
  ['[[1 0 1 0 0; 0 1 −2 1 0; 0 1 −1 0 1]]', 'R₂ ← R₂ − 2R₁, R₃ ← R₃ − R₁'],
  ['[[1 0 1 0 0; 0 1 −2 1 0; 0 0 1 −1 1]]', 'R₃ ← R₃ − R₂: pivot nelle prime tre colonne']],
  'Si aggiunge e₁: {(1, 2, 1), (0, 1, 1), (1, 0, 0)}. Le colonne di e₂ ed e₃ restano senza pivot: non servono più.'],
 ['p', 'La risposta non è unica. Con e₂, e₃, e₁ in quest’ordine avresti aggiunto e₂. Va bene qualunque vettore fuori dal piano W.'],
 ['h', 'Anche senza matrici'],
 ['p', 'In uno spazio di polinomi o di matrici puoi ragionare direttamente. Hai {1 + x} e vuoi una base dei polinomi di grado al massimo 1: serve un polinomio che non sia un suo multiplo, per esempio 1. In spazi più grandi conviene passare ai coefficienti e tornare ai vettori colonna.'],
 ['h', 'A che cosa serve completare'],
 ['p', 'È una mossa da dimostrazione. Hai un sottospazio, ne prendi una base, la allarghi a tutto V. In questo modo i vettori di V sono descritti da passi «dentro» il sottospazio e passi «fuori». La formula di Grassmann e quella della dimensione, la settimana prossima, partono entrambe così.'],
 ['err', 'Prendere come base le colonne della matrice <b>ridotta</b>. Le mosse sulle righe cambiano le colonne: nel primo esempio la colonna ridotta (1, 0, 0) non sta nemmeno in W. La riduzione serve solo a scoprire le <b>posizioni</b>; i vettori si prendono dall’elenco iniziale.'],
 ['ricorda', ['Ogni insieme indipendente si completa a una base.', 'Da ogni insieme di generatori si estrae una base.', 'Vettori in colonna: tieni quelli originali con il pivot.', 'Prima i vettori da conservare, poi il magazzino.', 'La base trovata dipende dall’ordine, il numero di vettori no.']],
 ['prova', [['Vuoi completare un insieme che contiene due vettori allineati. Si può?', 'No: è dipendente, e nessuna aggiunta lo rende una base.'], ['Una riduzione dà pivot nelle colonne 1, 2 e 4. Che cosa sai della colonna 3?', 'Il terzo vettore è combinazione dei primi due.'], ['Nel primo esempio potevi ottenere una base che contiene (1, 3, 2)?', 'Sì, mettendolo per primo nella matrice.']]]
] },

'd9-3': { domanda: 'Perché si dice che un piano ha dimensione 2, se contiene infiniti punti e infinite basi?', pezzi: [
 ['p', 'Le basi di un piano sono infinite, ma hanno tutte due vettori. Quel numero non dipende dalla scelta: è una proprietà del piano.'],
 ['f', 'dim V := |E|, con E base di V', [['|E|', 'il numero di vettori di una base'], ['ben definita', 'due basi di V hanno sempre lo stesso numero di elementi (teorema)'], ['dim {0} = 0', 'la sua base è l’insieme vuoto']]],
 ['p', 'Le note danno il teorema senza dimostrazione. In R<sup>s</sup> l’hai già visto con i pivot: una base richiede una matrice quadrata. Se una base è infinita, come {1, x, x², …} per R[x], si dice che la dimensione è infinita.'],
 ['idea', 'La dimensione conta le scelte libere: quanti numeri indipendenti devi dare per individuare un elemento.'],
 ['p', 'È anche il modo rapido per calcolarla. Conta i parametri liberi, dopo aver usato tutte le condizioni. R<sup>t</sup> ha dimensione t, le matrici s × t hanno dimensione s · t, una casella per volta.'],
 ['es', 'dimensione con una condizione (costruito)', 'W è l’insieme delle matrici 2 × 2 con a₁₁ + a₂₂ = 0. Trova una base e la dimensione.', [
  ['[[a b; c −a]]', 'uso la condizione: a₂₂ = −a₁₁'],
  ['a[[1 0; 0 −1]] + b[[0 1; 0 0]] + c[[0 0; 1 0]]', 'separo i tre parametri'],
  ['a = b = c = 0', 'se la somma è la matrice nulla, ogni casella è 0: indipendenti'],
  ['4 − 1 = 3', 'quattro caselle, una condizione']],
  'dim W = 3, e le tre matrici scritte sono una base.'],
 ['h', 'Quanti vettori servono'],
 ['p', 'Sapere la dimensione d ti dice molto prima ancora di fare conti.'],
 ['fig', figConta(), 'Con d = 3: sotto 3 vettori non si genera, sopra 3 c’è dipendenza. Proprio a 3 le due richieste diventano equivalenti.'],
 ['tab', ['Vettori in X', 'Sicuro', 'Da controllare'], [['meno di d', 'non genera', 'se è indipendente'], ['più di d', 'dipendente', 'se genera'], ['esattamente d', 'indipendente ⟺ genera', 'una delle due']]],
 ['p', 'L’ultima riga dimezza il lavoro. Se hai d vettori indipendenti sono già una base: potresti completarli, ma il totale deve essere d, quindi non c’è nulla da aggiungere. Se hai d generatori sono già una base: potresti toglierne, ma scenderesti sotto d.'],
 ['es', 'una verifica sola (costruito)', 'X = {(1, 2, 0), (0, 1, 3), (2, 0, 1)} è una base di R³?', [
  ['|X| = 3 = dim R³', 'basta l’indipendenza'],
  ['[[1 0 2; 2 1 0; 0 3 1]]', 'vettori in colonna'],
  ['[[1 0 2; 0 1 −4; 0 3 1]]', 'R₂ ← R₂ − 2R₁'],
  ['[[1 0 2; 0 1 −4; 0 0 13]]', 'R₃ ← R₃ − 3R₂: nessuna colonna senza pivot']],
  'Sì. Che generi R³ non serve verificarlo a parte.'],
 ['h', 'Sottospazi'],
 ['f', 'W ⊆ V ⟹ dim W ≤ dim V<br>e se dim W = dim V allora W = V', [['W', 'sottospazio di V'], ['ipotesi', 'per la seconda riga dim V deve essere <b>finita</b>']]],
 ['p', 'La seconda parte è comodissima. Per dimostrare che due sottospazi coincidono ti basta un’inclusione e la stessa dimensione. Per esempio due vettori indipendenti che soddisfano l’equazione di un piano ne sono automaticamente una base.'],
 ['p', 'Ne segue la mappa completa dei sottospazi di R³ che avevi visto a intuito: dimensione 0, solo l’origine; dimensione 1, rette; dimensione 2, piani; dimensione 3, tutto. Altri numeri non ci sono.'],
 ['h', 'Soluzioni di un sistema omogeneo'],
 ['p', 'Gauss dà un vettore di base per ogni variabile libera. Quindi la dimensione di W₀ è il numero di incognite meno il numero di pivot. Attenzione: conta i pivot, non le equazioni, perché alcune equazioni possono essere ripetizioni delle altre.'],
 ['err', 'Credere che bastino d vettori qualsiasi per avere una base. Il numero giusto è necessario, ma tre vettori di uno stesso piano di R³ restano inutili. E non usare la regola «indipendente ⟺ genera» se |X| ≠ d.'],
 ['ricorda', ['dim V = numero di vettori di una base qualsiasi.', 'In pratica: parametri liberi.', 'Più di d vettori: dipendenti. Meno di d: non generano.', 'Con d vettori basta verificare una delle due proprietà.', 'Stessa dimensione finita e inclusione: i sottospazi coincidono.']],
 ['prova', [['dim V = 5 e X ha 5 generatori. Sono indipendenti?', 'Sì: d generatori sono una base.'], ['Due piani per l’origine di R³ hanno la stessa dimensione: coincidono?', 'No: serve anche che uno sia contenuto nell’altro.'], ['Qual è la dimensione delle matrici 3 × 3 con diagonale nulla?', '9 − 3 = 6: restano libere le caselle fuori dalla diagonale.']]]
] },

'd9-4': { domanda: 'Se cambi i passi elementari con cui misuri, come cambiano i numeri che descrivono lo stesso punto?', pezzi: [
 ['p', 'Un vettore esiste prima dei suoi numeri. Le componenti che scrivi di solito sono i passi lungo e₁, e₂, … della base canonica. Con un’altra base il vettore resta fermo e cambiano solo i numeri.'],
 ['f', 'v = x₁e₁ + … + x<sub>d</sub>e<sub>d</sub><br>[v]<sub>E</sub> = (x₁, …, x<sub>d</sub>)', [['E = (e₁, …, e<sub>d</sub>)', 'base <b>ordinata</b> di V: qui gli eᵢ sono vettori qualsiasi della base'], ['xᵢ', 'le <b>coordinate</b> di v nella base E'], ['[v]<sub>E</sub>', 'la lista delle coordinate, un elemento di R<sup>d</sup>']]],
 ['p', 'Esistono perché E genera. Sono uniche perché E è indipendente: se v avesse due scritture, sottraendole avresti Σ(λᵢ − µᵢ)eᵢ = 0, quindi λᵢ = µᵢ per ogni i.'],
 ['fig', figGriglia(), 'La base disegna una griglia. Le coordinate dicono quanti passi fare lungo ciascuna direzione.'],
 ['idea', 'Il vettore è un luogo, le coordinate sono le indicazioni per arrivarci. Indicazioni diverse, stesso luogo.'],
 ['h', 'Calcolarle'],
 ['p', 'È un sistema: i vettori della base in colonna, v come termine noto. La soluzione esiste ed è unica.'],
 ['es', 'due sistemi di riferimento (costruito)', 'E = ((2, 1), (−1, 1)). Trova le coordinate di v = (4, 5) in E. Poi trova w sapendo che [w]<sub>E</sub> = (1, −2).', [
  ['a(2, 1) + b(−1, 1) = (4, 5)', 'cerco le dosi'],
  ['2a − b = 4, a + b = 5', 'componente per componente'],
  ['3a = 9, quindi a = 3', 'sommo le due equazioni'],
  ['b = 5 − 3 = 2', 'dalla seconda'],
  ['w = 1(2, 1) − 2(−1, 1)', 'per il secondo quesito uso le dosi date'],
  ['w = (2 + 2, 1 − 2)', 'niente sistema']],
  '[v]<sub>E</sub> = (3, 2); w = (4, −1). Dalle coordinate al vettore è un conto diretto, al contrario serve un sistema.'],
 ['p', 'La figura mostra proprio questo v. La base dell’esempio ha i vettori non perpendicolari e di lunghezze diverse: non è un problema, purché non siano allineati.'],
 ['h', 'L’ordine conta'],
 ['p', 'Le coordinate sono una lista, quindi serve sapere quale vettore viene per primo. Scambiando i due vettori di E, le coordinate di v diventano (2, 3). Per convenzione l’ordine è quello in cui i vettori sono scritti.'],
 ['h', 'Dentro un sottospazio'],
 ['p', 'Un vettore di R³ che sta in un piano può essere descritto con <b>due</b> numeri, se usi una base del piano.'],
 ['es', 'due numeri per un punto di un piano (costruito)', 'W: x − 2y + 3z = 0, base E = ((2, 1, 0), (−3, 0, 1)). Trova [v]<sub>E</sub> per v = (1, 2, 1).', [
  ['1 − 4 + 3 = 0', 'v sta davvero in W'],
  ['a(2, 1, 0) + b(−3, 0, 1) = (2a − 3b, a, b)', 'vettore generico'],
  ['a = 2, b = 1', 'seconda e terza componente'],
  ['2 · 2 − 3 · 1 = 1', 'la prima torna']],
  '[v]<sub>E</sub> = (2, 1). Tre componenti in R³, due coordinate in W: la dimensione di W è 2.'],
 ['h', 'Coordinate di un polinomio'],
 ['p', 'Nella base (1, x, x²) le coordinate di a + bx + cx² sono i coefficienti (a, b, c). Con un’altra base cambiano. Prendi E = (1, x − 1, (x − 1)²). Il polinomio x² si scrive 1 + 2(x − 1) + (x − 1)², come vedi sviluppando: 1 + 2x − 2 + x² − 2x + 1 = x². Quindi [x²]<sub>E</sub> = (1, 2, 1). È lo sviluppo di Taylor in 1.'],
 ['h', 'Le operazioni si conservano'],
 ['f', '[v + w]<sub>E</sub> = [v]<sub>E</sub> + [w]<sub>E</sub><br>[λv]<sub>E</sub> = λ[v]<sub>E</sub>', [['motivo', 'nelle combinazioni si sommano le dosi dello stesso vettore'], ['condizione', 'la <b>stessa</b> base dappertutto']]],
 ['p', 'In altre parole la funzione che a v associa [v]<sub>E</sub> è lineare. È il punto di partenza dell’unità sugli isomorfismi.'],
 ['err', 'Sommare coordinate prese in basi diverse. (3, 2) in E e (3, 2) nella base canonica sono due vettori differenti. Quando cambi base indica sempre quale, con [v]<sub>E</sub>.'],
 ['ricorda', ['Coordinate = dosi dei vettori della base.', 'Esistono perché genera, uniche perché indipendente.', 'Vettore → coordinate: sistema. Coordinate → vettore: conto diretto.', 'L’ordine dei vettori della base fa parte della base.', 'La lista delle coordinate ha dim V numeri.']],
 ['prova', [['Quali sono le coordinate di e₂ nella base E, se e₂ è il secondo vettore di E e d = 3?', '(0, 1, 0), qualunque sia la base.'], ['Quali coordinate ha il vettore nullo?', 'Tutte zero, in ogni base.'], ['[v]<sub>E</sub> = (1, 4) e sostituisci e₁ con 2e₁. Nuove coordinate?', '(½, 4): il passo è doppio, ne serve la metà.']]]
] },

'd9-5': { domanda: 'In che senso i polinomi di grado al massimo 2 «sono» R³?', pezzi: [
 ['p', 'Un polinomio non è una terna di numeri. Però puoi abbinare ogni polinomio alla terna dei suoi coefficienti, senza perdere nulla e senza cambiare i conti. Un abbinamento così si chiama <b>isomorfismo</b>.'],
 ['f', 'A : V → W isomorfismo:<br>A lineare e biettiva', [['lineare', 'conserva somme e multipli'], ['biettiva', 'abbina i vettori uno a uno, senza avanzi'], ['V, W isomorfi', 'esiste almeno un isomorfismo fra i due']]],
 ['fig', figIso(), 'A legge i coefficienti, A⁻¹ ricostruisce il polinomio. Puoi fare i conti dove ti è più comodo.'],
 ['idea', 'Due spazi isomorfi sono lo stesso spazio scritto in due lingue. L’isomorfismo è il dizionario.'],
 ['h', 'L’inversa è gratis'],
 ['p', 'Una funzione biettiva ha un’inversa. Che l’inversa sia anche <b>lineare</b> non va controllato: segue dalla linearità di A.'],
 ['passi', 'L’inversa è lineare', [['A(A⁻¹(v) + A⁻¹(w)) = v + w', 'A è lineare e annulla A⁻¹'], ['A⁻¹(v) + A⁻¹(w) = A⁻¹(v + w)', 'applico A⁻¹ ai due membri'], ['A(λA⁻¹(v)) = λv', 'stesso ragionamento per i multipli'], ['λA⁻¹(v) = A⁻¹(λv)', 'quindi A⁻¹ è un isomorfismo']]],
 ['h', 'Ogni spazio di dimensione d è una copia di R<sup>d</sup>'],
 ['f', 'dim V = d ⟹ V ≅ R<sup>d</sup><br>v ↦ [v]<sub>E</sub>', [['E', 'una base ordinata di V, scelta da te'], ['v ↦ [v]<sub>E</sub>', 'a ogni vettore le sue coordinate'], ['inversa', '(x₁, …, x<sub>d</sub>) ↦ x₁e₁ + … + x<sub>d</sub>e<sub>d</sub>']]],
 ['p', 'È lineare perché le coordinate si sommano. È biettiva perché ogni lista di dosi corrisponde a un solo vettore. Il dizionario però dipende dalla base: base diversa, dizionario diverso.'],
 ['p', 'Conseguenza: due spazi di dimensione finita sono isomorfi <b>se e solo se</b> hanno la stessa dimensione. Un isomorfismo infatti manda una base in una base, quindi il numero di vettori si conserva.'],
 ['es', 'sfruttare il dizionario (costruito)', '1 + x, x + x², 1 + x² sono una base dei polinomi di grado al massimo 2?', [
  ['(1, 1, 0), (0, 1, 1), (1, 0, 1)', 'coordinate nella base (1, x, x²)'],
  ['[[1 0 1; 1 1 0; 0 1 1]]', 'in colonna'],
  ['[[1 0 1; 0 1 −1; 0 1 1]]', 'R₂ ← R₂ − R₁'],
  ['[[1 0 1; 0 1 −1; 0 0 2]]', 'R₃ ← R₃ − R₂: tre pivot']],
  'Sì. Il conto è stato fatto in R³, la risposta vale per i polinomi: l’isomorfismo trasporta indipendenza e generazione nei due versi.'],
 ['es', 'matrici simmetriche (costruito)', 'Le matrici [[a b; b c]] formano uno spazio isomorfo a quale R<sup>d</sup>? Scrivi un isomorfismo.', [
  ['[[a b; b c]] ↦ (a, b, c)', 'tre parametri liberi'],
  ['somma di matrici ↦ somma di terne', 'le caselle si sommano una per una: lineare'],
  ['(a, b, c) ↦ [[a b; b c]]', 'l’inversa esiste: biettiva']],
  'A R³. Come matrici 2 × 2 hanno quattro caselle, ma i dati indipendenti sono tre.'],
 ['h', 'Esempi e controesempi'],
 ['ul', ['Le rotazioni intorno all’origine, le omotetie v ↦ λv con λ ≠ 0, le riflessioni rispetto a un piano per l’origine sono isomorfismi: si possono sempre annullare.', 'Le proiezioni no: schiacciano, e quello che è schiacciato non si recupera.', 'Una trasformazione da R³ a R² non lo è mai: le dimensioni sono diverse.']],
 ['p', 'Un esempio sorprendente delle note è l’esponenziale. Va da R ai numeri positivi, dove però la «somma» è definita come prodotto. La proprietà e<sup>a + b</sup> = e<sup>a</sup>e<sup>b</sup> dice esattamente che è lineare, con quelle operazioni. L’inversa è il logaritmo.'],
 ['p', 'In dimensione infinita l’intuizione va tenuta a freno. La funzione f(x) ↦ f(x²) è un isomorfismo fra tutti i polinomi e quelli con soli esponenti pari, che ne sono una parte. Con dimensione finita uno spazio non può mai essere isomorfo a una sua parte propria.'],
 ['err', 'Scrivere V = R³ al posto di V ≅ R³. Sono spazi diversi con la stessa struttura. Nella pratica: se la domanda è sui polinomi, dopo aver lavorato con le terne riporta la risposta a polinomi.'],
 ['ricorda', ['Isomorfismo = lineare + biettiva.', 'L’inversa di un isomorfismo è lineare.', 'Scelta una base, v ↦ [v]<sub>E</sub> è un isomorfismo con R<sup>d</sup>.', 'Dimensione finita: isomorfi ⟺ stessa dimensione.', 'Un isomorfismo manda basi in basi.']],
 ['prova', [['Le matrici 2 × 2 e i vettori di R⁴ sono isomorfi?', 'Sì: entrambi hanno dimensione 4.'], ['A e B sono isomorfismi e si possono comporre. La composizione lo è?', 'Sì: composizione di lineari è lineare, di biettive è biettiva.'], ['L’omotetia v ↦ 0v è un isomorfismo?', 'No, se V ≠ {0}: manda tutto in 0.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
