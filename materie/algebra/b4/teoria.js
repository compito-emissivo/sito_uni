/* Teoria del Blocco 4 di algebra · settimana 4, seconda parte (sistemi lineari, Gauss). Fonti: note di D'Adderio p. 27-28, appunti di Edoardo p. 35-37. Settimane 5 e 6 in teoria_d5.js e teoria_d6.js.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle note né dalle schede. Ricalcoli in tests/teoria_algebra_b4_test.js.
 * ~v = freccia, [[1 2|3; 4 5|6]] = matrice (materie/algebra/core/pagine.js). */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, P = T.palla;

function figTre() {
 var q = function (x, t, d) { return L(x, 100, x + 100, 100, C.mu, 0, 1.2) + L(x + 14, 20, x + 14, 114, C.mu, 0, 1.2) + d(function (a, b) { return [x + 14 + a * 16, 100 - b * 16]; }) + s(x + 50, 136, t, { a: 'middle', b: 1 }); };
 return T.svg(334, 146, 'Due rette nel piano: si incontrano in un punto, sono parallele, coincidono.',
  q(4, 'una', function (p) { return U.li(p(-0.3, 4.3), p(4.6, -0.6), C.p, 0, 2.4) + U.li(p(1.4, -0.6), p(5, 3), C.s, 0, 2.4) + P(p(3, 1)[0], p(3, 1)[1], 4.5, C.tx); })
  + q(116, 'nessuna', function (p) { return U.li(p(-0.3, 4.3), p(4.6, -0.6), C.p, 0, 2.4) + U.li(p(-0.3, 3.3), p(3.6, -0.6), C.s, 0, 2.4); })
  + q(228, 'infinite', function (p) { return U.li(p(-0.3, 4.3), p(4.6, -0.6), C.p, 0, 6) + U.li(p(-0.3, 4.3), p(4.6, -0.6), C.s, 0, 2); }));
}
function figScalini() {
 var M = [['■', '∗', '∗', '∗', '∗'], ['0', '0', '■', '∗', '∗'], ['0', '0', '0', '■', '∗'], ['0', '0', '0', '0', '0']], x = 30, y = 14, a = 38, b = 28, h = function (i, j, k) { return L(x + j * a, y + i * b, x + k * a, y + i * b, C.s, 0, 2) + (k < 5 ? L(x + k * a, y + i * b, x + k * a, y + (i + 1) * b, C.s, 0, 2) : ''); };
 return T.svg(330, 160, 'Matrice a scalini: ogni pivot sta più avanti di quello sopra, sotto la scala solo zeri.', U.tab(x, y, M, a, b, function (i, j) { return M[i][j] === '■' ? C.p : M[i][j] === '0' ? C.mu : 0; }) + h(1, 0, 2) + h(2, 2, 3) + h(3, 3, 5)
  + s(240, 36, '■ pivot', { c: C.p, b: 1 }) + s(240, 60, '∗ qualsiasi', {}) + s(240, 84, '0 zero', { c: C.mu }) + s(30, 150, 'sotto la scala: solo zeri', { c: C.s }));
}
function figLeggi() {
 var r = function (y, M, t, c) { return U.tab(16, y, [M], 30, 28, function () { return c; }, 3) + s(158, y + 19, t, { c: c, b: 1 }); };
 return T.svg(330, 140, 'Come leggere l’ultima riga: contraddizione, pivot nella terza incognita, riga di zeri.', r(8, ['0', '0', '0', '7'], '0 = 7: impossibile', C.d) + r(54, ['0', '0', '2', '6'], '2z = 6: z = 3', C.ok) + r(100, ['0', '0', '0', '0'], '0 = 0: non dice nulla', C.p));
}

SITO.teoria('algebra', 'b4', U.V({
'd4s': { filo: 'Risolvere un sistema vuol dire cercare i valori che accontentano tutte le equazioni insieme. Il metodo di Gauss lo fa togliendo un’incognita alla volta, senza mai cambiare le soluzioni. Alla fine il sistema si legge a colpo d’occhio: nessuna soluzione, una sola, oppure infinite, e in quest’ultimo caso sai dire anche quante direzioni libere hai.' },

'd4s-1': { domanda: 'Perché un sistema lineare può avere una soluzione o infinite, ma mai esattamente due?', pezzi: [
 ['p', 'Un’<b>equazione lineare</b> contiene le incognite solo al primo grado, ognuna moltiplicata per un numero e poi sommata alle altre: niente quadrati, prodotti fra incognite, radici o seni. Un <b>sistema</b> è un elenco di equazioni da rispettare tutte insieme. Una soluzione, quindi, è <b>un solo oggetto</b>: la lista completa dei valori, per esempio il punto (x, y).'],
 ['f', 'a₁x₁ + a₂x₂ + … + a<sub>t</sub>x<sub>t</sub> = b', [['x₁, …, x<sub>t</sub>', 'le incognite; t è il loro numero'], ['a₁, …, a<sub>t</sub> ∈ R', 'i coefficienti, numeri fissati'], ['b ∈ R', 'il termine noto'], ['omogenea', 'si dice quando b = 0']]],
 ['h', 'Guardalo nel piano'],
 ['p', 'Con due incognite ogni equazione (con almeno un coefficiente non nullo) è una retta. Un punto risolve il sistema quando sta su tutte le rette. Due rette possono solo incrociarsi, essere parallele disgiunte o coincidere.'],
 ['fig', figTre(), 'I tre casi della tabella: rette incidenti, parallele disgiunte, coincidenti.'],
 ['tab', ['Sistema', 'Che cosa si vede', 'Soluzioni'], [['x + y = 4<br>x − y = 2', 'pendenze diverse', 'solo (3, 1)'], ['x + y = 4<br>2x + 2y = 6', 'la seconda dice x + y = 3', 'nessuna'], ['x + y = 4<br>2x + 2y = 8', 'stessa equazione due volte', 'tutti i punti (4 − t, t)']]],
 ['p', 'Un sistema senza soluzioni si dice <b>impossibile</b>; se ne ha almeno una è <b>compatibile</b>. In R³ le equazioni sono piani, in R<sup>t</sup> non si disegnano più, ma i casi restano questi tre.'],
 ['h', 'Perché due non può succedere'],
 ['idea', 'Se due punti stanno su un piano, ci sta dentro tutta la retta che li unisce. Allo stesso modo, se due punti risolvono ogni equazione, la risolve ogni punto della retta che li collega.'],
 ['p', 'Ecco la verifica. Siano p e q due soluzioni diverse. Per ogni t ∈ R considera il punto (1 − t)p + tq: con t = 0 sei in p, con t = 1 sei in q. Prendi una qualunque equazione del sistema, con termine noto b. Il lato con le incognite vale b in p e vale b in q. Nel nuovo punto vale quindi:'],
 ['passi', 'La retta per p e q è fatta di soluzioni', [
  ['(1 − t)b + tb', 'le incognite compaiono solo al primo grado, quindi il valore si distribuisce sulla combinazione'],
  ['= b − tb + tb', 'sviluppi il prodotto'],
  ['= b', 'l’equazione è rispettata per ogni t']]],
 ['p', 'Poiché p ≠ q, valori diversi di t danno punti diversi: le soluzioni sono infinite. Nota dove ho usato la linearità: con x² = 1 le soluzioni sono esattamente due, ma quella non è un’equazione lineare.'],
 ['es', 'dai la risposta senza risolvere (costruito)', 'Per quali valori di k il sistema x − 2y = 3, −3x + 6y = k ha soluzioni?', [
  ['−3(x − 2y) = −3x + 6y', 'il primo membro della seconda equazione è quello della prima moltiplicato per −3'],
  ['−3x + 6y = −9', 'quindi, se vale la prima, il primo membro della seconda è obbligato'],
  ['k = −9', 'solo così le due richieste vanno d’accordo; per ogni altro k le rette sono parallele disgiunte']],
  'Per k = −9 infinite soluzioni, (3 + 2t, t) con t ∈ R. Per k ≠ −9 nessuna. In nessun caso una sola.'],
 ['h', 'Contare le equazioni non basta'],
 ['p', 'Viene naturale pensare «due equazioni e due incognite, quindi una soluzione». La tabella mostra che è falso: lì le equazioni sono sempre due. Conta quante informazioni <b>nuove</b> portano, e se si contraddicono. Le equazioni ripetute o ricavabili dalle altre non aggiungono nulla. Per distinguerle in modo sicuro serve un metodo, ed è l’eliminazione di Gauss.'],
 ['err', 'Scrivere «le soluzioni sono 3 e 1». La soluzione è una sola, la coppia (3, 1). Altro errore tipico: controllare i valori in una sola equazione. Vanno sostituiti in <b>tutte</b>.'],
 ['ricorda', ['Lineare = incognite solo al primo grado, senza prodotti fra loro.', 'Soluzione = una lista completa di valori che rispetta tutte le equazioni.', 'Casi possibili in R: nessuna, una, infinite.', 'Due soluzioni diverse ne producono infinite: tutta la retta che le unisce.', 'Il numero di equazioni, da solo, non dice quante sono le soluzioni.']],
 ['prova', [['L’equazione xy = 4 è lineare?', 'No: contiene il prodotto di due incognite. Il suo grafico è un’iperbole, non una retta.'], ['Sai che (0, 0) e (2, 5) risolvono un sistema lineare. Trova un’altra soluzione.', 'Il punto medio (1, 5/2), oppure (4, 10): vanno bene tutti i punti (2t, 5t).'], ['Tre rette nel piano possono dare un sistema con una sola soluzione?', 'Sì, se passano tutte per lo stesso punto. Tre rette prese a caso di solito formano un triangolo, e il sistema è impossibile.']]]
] },

'd4s-2': { domanda: 'Come si semplifica un sistema essendo sicuri di non perdere o inventare soluzioni?', pezzi: [
 ['p', 'Un sistema «a scala» si risolve da solo: l’ultima equazione dà un’incognita, la penultima un’altra, e risali. L’eliminazione di Gauss trasforma un sistema qualunque in uno a scala. Il punto delicato è cambiare le equazioni <b>senza cambiare le soluzioni</b>.'],
 ['h', 'Le tre mosse permesse'],
 ['ul', ['<b>Scambiare</b> due equazioni: l’ordine non conta.', '<b>Moltiplicare</b> un’equazione per λ ≠ 0.', '<b>Sommare</b> a un’equazione un multiplo di un’altra: R<sub>i</sub> ← R<sub>i</sub> + λR<sub>j</sub>, con i ≠ j.']],
 ['idea', 'Ogni mossa si può annullare con una mossa dello stesso tipo: riscambi, moltiplichi per 1/λ, sottrai λR<sub>j</sub>. Se puoi tornare indietro non hai perso informazioni. Per questo λ = 0 è vietato nella seconda mossa: trasformerebbe l’equazione in 0 = 0 e da lì non si torna.'],
 ['p', 'Più in dettaglio: chi risolve il vecchio sistema risolve anche il nuovo, perché le nuove equazioni sono ottenute sommando e moltiplicando uguaglianze vere. Siccome la mossa si inverte, vale anche il contrario. I due insiemi di soluzioni coincidono.'],
 ['h', 'Dove vuoi arrivare: gli scalini'],
 ['p', 'Il <b>pivot</b> di una riga è il suo primo coefficiente non nullo. La forma è <b>a scalini</b> quando ogni pivot sta più avanti, verso destra, del pivot della riga sopra, e le eventuali righe di zeri stanno in fondo.'],
 ['fig', figScalini(), 'Forma a scalini. I gradini possono essere larghi più di una colonna, ma scendono sempre di una riga alla volta.'],
 ['h', 'La procedura'],
 ['ul', ['Guarda la prima colonna che contiene un numero non nullo e, se serve, scambia le righe per averlo in alto: è il pivot.', 'Azzera tutto ciò che sta <b>sotto</b> il pivot, sommando multipli della riga del pivot.', 'Lascia stare quella riga e ripeti sulle righe rimaste.']],
 ['f', 'λ = −' + fr('numero da azzerare', 'pivot'), [['λ', 'il multiplo da usare in R<sub>i</sub> ← R<sub>i</sub> + λR<sub>pivot</sub>'], ['pivot', 'non nullo per definizione, quindi la divisione è lecita']]],
 ['es', 'tre equazioni (costruito)', 'Risolvi x + 2y + z = 2, 2x + 5y + z = 0, −x + y + 2z = 4.', [
  ['R₂ ← R₂ − 2R₁<br>y − z = −4', '2x si annulla; anche il termine noto cambia: 0 − 2·2 = −4'],
  ['R₃ ← R₃ + R₁<br>3y + 3z = 6', '−x si annulla con x; nel termine noto 4 + 2 = 6'],
  ['R₃ ← R₃ − 3R₂<br>6z = 18', 'usi la nuova R₂ per togliere 3y; nel termine noto 6 − 3·(−4) = 18'],
  ['z = 3', 'ultima equazione'],
  ['y = −4 + 3 = −1', 'risali alla seconda'],
  ['x = 2 − 2·(−1) − 3 = 1', 'risali alla prima']],
  '(1, −1, 3). Controllo sulle equazioni di partenza: 1 − 2 + 3 = 2, 2 − 5 + 3 = 0, −1 − 1 + 6 = 4.'],
 ['p', 'Il controllo finale costa venti secondi e va fatto sul sistema <b>originale</b>: se lo fai su quello ridotto non ti accorgi degli errori commessi mentre riducevi.'],
 ['h', 'Due consigli da compito'],
 ['ul', ['Scrivi accanto a ogni passaggio la mossa usata. Se il risultato non torna, trovi il punto in fretta.', 'Se in una riga c’è già un 1 o un −1 nella colonna giusta, portala in alto: eviti le frazioni.']],
 ['err', 'Modificare i coefficienti e dimenticare il termine noto: la mossa agisce su <b>tutta</b> l’equazione. Altro errore: cambiare R₂ usando R₃ e, nello stesso passaggio, R₃ usando la vecchia R₂. Così puoi perdere un’equazione. Una mossa alla volta.'],
 ['ricorda', ['Mosse: scambio, prodotto per λ ≠ 0, somma di un multiplo di un’altra riga.', 'Sono tutte reversibili: per questo le soluzioni non cambiano.', 'Pivot = primo coefficiente non nullo della riga.', 'A scalini = pivot sempre più avanti scendendo, righe nulle in fondo.', 'Si scende eliminando, si risale sostituendo, si controlla sul sistema originale.']],
 ['prova', [['La mossa R₁ ← 2R₁ + 3R₂ è lecita?', 'Sì: è prima R₁ ← 2R₁ e poi R₁ ← R₁ + 3R₂, due mosse permesse.'], ['E la mossa che scrive R₂ al posto di R₁?', 'No: R₁ va perduta e resta due volte R₂. Equivale a moltiplicare R₁ per 0.'], ['Pivot 3, sotto c’è 5. Quale multiplo della riga del pivot sommi?', 'λ = −5/3. Per evitare frazioni puoi anche scrivere 3R₂ − 5R₁ al posto di R₂: è lecito perché 3 ≠ 0.']]]
] },

'd4s-3': { domanda: 'Finita l’eliminazione, che cosa guardi per dire subito quante soluzioni ci sono?', pezzi: [
 ['p', 'Le righe a scalini parlano da sole, se le leggi nell’ordine giusto. Prima domanda: c’è una <b>contraddizione</b>? Seconda, solo se la risposta è no: ci sono incognite <b>senza pivot</b>?'],
 ['fig', figLeggi(), 'Tre possibili ultime righe in un sistema con incognite x, y, z. Solo la prima chiude la questione da sola.'],
 ['h', 'Prima: la contraddizione'],
 ['p', 'Una riga con tutti i coefficienti nulli e termine noto diverso da zero dice, per esempio, 0 = 7. Nessun valore può renderla vera, quindi il sistema è impossibile, qualunque cosa dicano le altre righe. In altre parole: il pivot è finito nella colonna dei termini noti.'],
 ['h', 'Poi: le variabili libere'],
 ['p', 'Se non ci sono contraddizioni, ogni incognita con un pivot nella sua colonna si ricava dalle altre. Un’incognita <b>senza</b> pivot non è vincolata: le dai un valore a piacere, cioè un parametro. Si chiama <b>variabile libera</b>.'],
 ['f', 'variabili libere = t − r', [['t', 'numero delle incognite'], ['r', 'numero dei pivot'], ['quando vale', 'se il sistema è compatibile']]],
 ['tab', ['Contraddizione', 'Libere', 'Soluzioni'], [['sì', 'non importa', 'nessuna'], ['no', '0', 'una sola'], ['no', 'almeno 1', 'infinite']]],
 ['idea', 'Ogni pivot è un’informazione utile che toglie una libertà. Parti con t libertà, i pivot ne tolgono r, ne restano t − r. Zero libertà significa un punto, una libertà una retta, due un piano.'],
 ['es', 'un sistema con un parametro (costruito)', 'Per quali k è compatibile il sistema x + y + 2z = 1, x + 2y + 3z = 3, 2x + 3y + 5z = k? Trova le soluzioni.', [
  ['R₂ ← R₂ − R₁<br>y + z = 2', 'azzeri x nella seconda'],
  ['R₃ ← R₃ − 2R₁<br>y + z = k − 2', 'azzeri x nella terza'],
  ['R₃ ← R₃ − R₂<br>0 = k − 4', 'i coefficienti si annullano tutti: resta una condizione su k'],
  ['k ≠ 4', 'riga contraddittoria: nessuna soluzione'],
  ['k = 4: z = t', '2 pivot e 3 incognite: una libera, z, che non ha pivot'],
  ['y = 2 − t', 'dalla seconda'],
  ['x = 1 − (2 − t) − 2t = −1 − t', 'dalla prima']],
  'Per k = 4 una retta: (−1, 2, 0) + t(−1, −1, 1), con t ∈ R. Per k ≠ 4 nessuna soluzione.'],
 ['p', 'Scrivere la risposta come «punto + parametro per direzione» ti fa vedere la figura e ti dà un controllo doppio. Prendi la terza equazione. Il punto deve risolverla: −2 + 6 + 0 = 4. La direzione deve dare zero al posto del termine noto: −2 − 3 + 5 = 0. Il perché dello zero arriva nella settimana 6.'],
 ['h', 'La riga 0 = 0 non basta'],
 ['p', 'Una riga di zeri significa solo che un’equazione era ripetuta o ricavabile dalle altre. Non vuol dire «infinite soluzioni». Tre equazioni in due incognite possono ridursi a due pivot e una riga di zeri: la soluzione è una sola. Conta sempre pivot e incognite, non le righe nulle.'],
 ['h', 'Quando il parametro sta nei coefficienti'],
 ['p', 'Se durante l’eliminazione vuoi dividere per un’espressione come k − 1, fermati: puoi farlo solo quando k ≠ 1. Il caso k = 1 va trattato <b>a parte</b>, ripartendo dalla riga prima della divisione. Quando puoi, scegli come pivot un numero vero e rimanda il parametro in fondo.'],
 ['err', 'Dichiarare libera un’incognita perché «manca» dall’ultima riga. Le libere si riconoscono dalle colonne: sono quelle senza pivot. Altro errore: dimenticare un’incognita che non compare in nessuna equazione. In R³, se z non c’è, z è libera.'],
 ['ricorda', ['Per prima cosa cerca una riga 0 = numero non nullo.', 'Senza contraddizioni, le libere sono le colonne senza pivot: t − r.', 'Nessuna libera, una soluzione; almeno una libera, infinite.', 'La riga 0 = 0 non decide nulla da sola.', 'Con i parametri, ogni divisione apre un caso da studiare a parte.']],
 ['prova', [['Un sistema compatibile ha 6 incognite e 4 pivot. Quanti parametri nella soluzione?', '6 − 4 = 2.'], ['Può avere una sola soluzione un sistema con 2 equazioni e 3 incognite?', 'No: i pivot sono al massimo 2, quindi resta almeno una libera. O è impossibile, o ha infinite soluzioni.'], ['L’ultima riga è (0 0 k² − 9 | k − 3). Che cosa succede per k = 3 e per k = −3?', 'k = 3: diventa 0 = 0, e z è libera se non ci sono contraddizioni altrove. k = −3: diventa 0 = −6, impossibile.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
