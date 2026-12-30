/* Teoria del Blocco 6 di algebra · settimana 10 (Grassmann, formula della dimensione, rango, matrice in due basi). Fonti: note di D'Adderio p. 56-62, appunti di Edoardo p. 77-83. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figGrassmann() {
 var q = function (x, y, c) { return T.riq(x, y, 34, 30, { c: c, r: 6 }); }, h = '', i;
 for (i = 0; i < 4; i++) h += q(70 + 40 * i, 28, i < 2 ? C.p : C.ok); for (i = 2; i < 5; i++) h += q(70 + 40 * i, 78, i < 4 ? C.ok : C.s); for (i = 0; i < 5; i++) h += q(70 + 40 * i, 136, i < 2 ? C.p : i < 4 ? C.ok : C.s);
 return T.svg(334, 200, 'W1 ha quattro direzioni, W2 tre, due in comune: la somma ne ha cinque.', h + s(8, 48, 'W₁: 4', { c: C.p, b: 1 }) + s(8, 98, 'W₂: 3', { c: C.s, b: 1 }) + s(8, 156, 'W₁ + W₂', { b: 1 }) + s(187, 18, 'in comune: 2', { a: 'middle', c: C.ok, b: 1 }) + s(167, 190, '4 + 3 − 2 = 5', { a: 'middle', b: 1 }));
}
function figDim() {
 return T.svg(334, 200, 'Le direzioni di V si dividono: alcune finiscono in zero e formano il nucleo, le altre arrivano e formano l’immagine.', T.riq(10, 30, 116, 62, { c: C.p, r: 8 }) + T.riq(10, 98, 116, 62, { c: C.ok, r: 8 }) + s(68, 20, 'V', { a: 'middle', b: 1 }) + s(68, 66, 'Ker A', { a: 'middle', c: C.p, b: 1 }) + s(68, 134, 'il resto', { a: 'middle', c: C.ok, b: 1 }) + F(130, 61, 226, 61, C.p) + P(236, 61, 6, C.p) + s(250, 66, '0', { c: C.p, b: 1 }) + F(130, 129, 208, 129, C.ok) + T.riq(212, 98, 112, 62, { c: C.ok, r: 8 }) + s(268, 134, 'Im A', { a: 'middle', c: C.ok, b: 1 }) + s(268, 20, 'W', { a: 'middle', b: 1 }) + s(167, 188, 'dim V = dim Ker A + dim Im A', { a: 'middle', b: 1 }));
}
function figRango() {
 var b = function (x, y, w, h, c, t) { return T.riq(x, y, w, h, { c: c, r: 7 }) + s(x + w / 2, y + h / 2 + 5, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 190, 'Da uno spazio grande a uno piccolo si schiaccia; da uno piccolo a uno grande non si riempie.', b(24, 16, 56, 90, C.p, 'R⁴') + F(84, 61, 100, 61, C.tx) + b(104, 32, 50, 56, C.ok, 'R²') + b(190, 32, 50, 56, C.p, 'R²') + F(244, 61, 260, 61, C.tx) + b(264, 16, 56, 90, C.ok, 'R⁴') + s(88, 132, 'nucleo non nullo', { a: 'middle', c: C.d, b: 1 }) + s(256, 132, 'non riempie', { a: 'middle', c: C.d, b: 1 }) + s(88, 152, 'mai iniettiva', { a: 'middle' }) + s(256, 152, 'mai suriettiva', { a: 'middle' }) + s(167, 182, 'un isomorfismo vuole dimensioni uguali', { a: 'middle' }));
}
function figBase() {
 var d = function (alt, a, b, n, t) { var o = [36, 122], q = function (h, k) { return [o[0] + a[0] * h + b[0] * k, o[1] - a[1] * h - b[1] * k]; }, h = '', i; for (i = 0; i <= 2; i++) h += U.li(q(0, i), q(2, i), C.mu, 1, 1) + U.li(q(i, 0), q(i, 2), C.mu, 1, 1); return T.svg(190, 184, alt, h + U.fr(o, q(1, 0), C.p) + U.fr(o, q(0, 1), C.s) + U.fr(o, q(1, 1), C.ok) + P(o[0], o[1], 4, C.tx) + U.tx(q(1, 0), 4, 18, n[0], { a: 'middle', c: C.p, b: 1 }) + U.tx(q(0, 1), -8, 0, n[1], { a: 'end', c: C.s, b: 1 }) + U.tx(q(1, 1), 7, -8, n[2], { c: C.ok, b: 1 }) + s(95, 178, t, { a: 'middle', b: 1 })); };
 return [d('La griglia di partenza, disegnata dalla base.', [48, 5], [10, 40], ['e₁', 'e₂', 'v'], 'scegli la base'), d('La griglia di arrivo: decisa dalle immagini dei due vettori.', [50, -9], [16, 42], ['f₁', 'f₂', 'A(v)'], 'decidi le immagini')];
}
function figColonna() {
 var b = function (x, y, w, t, c) { return T.riq(x, y, w, 34, { c: c, r: 7 }) + s(x + w / 2, y + 22, t, { a: 'middle', c: c, b: 1 }); };
 return T.svg(334, 178, 'Ricetta della colonna j: prendi il vettore della base di partenza, applica A, scrivi il risultato nella base di arrivo.', b(8, 14, 74, 'eⱼ', C.p) + F(86, 31, 122, 31, C.tx) + s(104, 24, 'A', { a: 'middle', b: 1 }) + b(126, 14, 74, 'A(eⱼ)', C.s) + F(163, 52, 163, 84, C.tx) + s(174, 73, 'coordinate in F', {}) + b(112, 88, 102, '(A₁ⱼ, …, Aₛⱼ)', C.ok) + F(163, 126, 163, 146, C.tx) + s(163, 168, 'colonna j di m(A)', { a: 'middle', c: C.ok, b: 1 }));
}

SITO.teoria('algebra', 'b6', U.V({
'd10': { filo: 'La dimensione diventa uno strumento di calcolo. Due formule ti dicono quanto è grande un sottospazio senza calcolarlo: una per somme e intersezioni, una per nucleo e immagine. Da qui segue quando una trasformazione è invertibile, e poi l’ultimo passo: qualsiasi trasformazione lineare, scelte due basi, diventa una matrice.' },

'd10-1': { domanda: 'Quante direzioni ha la somma di due sottospazi che si sovrappongono?', pezzi: [
 ['p', 'Somma le direzioni del primo e quelle del secondo. Quelle in comune le hai contate due volte: toglile una volta. È lo stesso conto che faresti con due elenchi di persone.'],
 ['f', 'dim(W₁ + W₂) = dim W₁ + dim W₂ − dim(W₁ ∩ W₂)', [['W₁, W₂', 'sottospazi dello stesso V'], ['W₁ ∩ W₂', 'le direzioni contate due volte'], ['nome', 'formula di <b>Grassmann</b>; qui dimensioni finite']]],
 ['fig', figGrassmann(), 'Ogni quadrato è un vettore di base. I due in comune compaiono in entrambe le righe, ma nella somma una volta sola.'],
 ['p', 'La figura è già la dimostrazione, a patto di scegliere bene le basi. Non puoi partire da due basi qualsiasi di W₁ e W₂: potrebbero non avere vettori in comune. Parti dall’intersezione e completa.'],
 ['passi', 'La dimostrazione', [['e₁, …, e<sub>r</sub>', 'base di W₁ ∩ W₂'], ['e₁, …, e<sub>r</sub>, x₁, …, x<sub>p</sub>', 'la completo a una base di W₁'], ['e₁, …, e<sub>r</sub>, y₁, …, y<sub>q</sub>', 'la completo a una base di W₂'], ['e, x, y insieme', 'generano W₁ + W₂; sono anche indipendenti'], ['r + p + q = (r + p) + (r + q) − r', 'conto i vettori: è la formula']]],
 ['p', 'L’indipendenza si vede così. In una combinazione nulla porta le y dall’altra parte: ottieni un vettore che sta in W₂ perché è fatto di y, e in W₁ perché è fatto di e e di x. Quindi sta nell’intersezione e si scrive con le sole e. Ma e e y insieme sono indipendenti, dunque le dosi delle y sono 0. Restano e e x, indipendenti anche loro.'],
 ['idea', 'Grassmann funziona come una bilancia: più i due sottospazi si sovrappongono, meno spazio nuovo aprono.'],
 ['h', 'Usarla per stimare'],
 ['p', 'Spesso l’intersezione non è nota, ma la formula mette dei limiti. Serve un solo fatto in più: W₁ + W₂ sta dentro V, quindi la sua dimensione è al massimo dim V.'],
 ['f', 'dim(W₁ ∩ W₂) ≥ dim W₁ + dim W₂ − dim V', [['quando è utile', 'se il secondo membro è positivo, i due si incontrano <b>per forza</b> oltre l’origine'], ['se è ≤ 0', 'non dice niente: l’intersezione può essere {0}']]],
 ['es', 'limiti in R⁶ (costruito)', 'In R⁶ dim W₁ = 4 e dim W₂ = 5. Quali valori può avere dim(W₁ ∩ W₂)?', [
  ['dim(W₁ + W₂) ≤ 6', 'sta in R⁶'],
  ['dim(W₁ + W₂) ≥ 5', 'contiene W₂'],
  ['4 + 5 − 6 = 3', 'intersezione minima'],
  ['4 + 5 − 5 = 4', 'intersezione massima: W₁ contenuto in W₂']],
  '3 oppure 4. In nessun caso la somma può essere diretta.'],
 ['h', 'Usarla per calcolare'],
 ['p', 'La somma è facile: metti insieme i generatori e conta i pivot. L’intersezione è più scomoda. Con la formula ne trovi almeno la dimensione, e sai quando hai finito di cercare vettori.'],
 ['es', 'somma e intersezione in R⁴ (costruito)', 'W₁ = ⟨(1, 0, 1, 0), (0, 1, 0, 1)⟩, W₂ = ⟨(1, 1, 1, 1), (1, 0, 0, 0)⟩. Trova le dimensioni e una base dell’intersezione.', [
  ['dim W₁ = 2, dim W₂ = 2', 'coppie non allineate'],
  ['(1, 1, 1, 1) = (1, 0, 1, 0) + (0, 1, 0, 1)', 'il primo generatore di W₂ sta anche in W₁'],
  ['(1, 0, 0, 0) ∉ W₁', 'in W₁ prima e terza componente sono uguali'],
  ['dim(W₁ + W₂) = 3', 'tre generatori indipendenti: i due di W₁ e (1, 0, 0, 0)'],
  ['2 + 2 − 3 = 1', 'l’intersezione è una retta']],
  'dim(W₁ ∩ W₂) = 1, con base {(1, 1, 1, 1)}: un vettore comune non nullo l’avevi già, e la formula garantisce che non ce ne sono altri indipendenti.'],
 ['p', 'Con somma diretta l’intersezione ha dimensione 0 e la formula diventa una somma semplice. Vale anche il contrario: se le dimensioni si sommano esattamente, la somma è diretta. È un modo rapido per verificarlo.'],
 ['err', 'Usare dim V al posto di dim(W₁ + W₂). La somma può essere più piccola di V. Nell’esempio in R⁴, 2 + 2 − 4 = 0 porterebbe a dire che l’intersezione è {0}, e invece è una retta.'],
 ['ricorda', ['dim(W₁ + W₂) + dim(W₁ ∩ W₂) = dim W₁ + dim W₂.', 'La dimensione della somma si calcola con i pivot dei generatori uniti.', 'Limite inferiore dell’intersezione: dim W₁ + dim W₂ − dim V.', 'Somma diretta ⟺ le dimensioni si sommano.', 'La prova parte da una base dell’intersezione e la completa.']],
 ['prova', [['Due piani per l’origine di R³ possono avere in comune solo l’origine?', 'No: 2 + 2 − 3 = 1, almeno una retta.'], ['In R⁵ dim W₁ = 2, dim W₂ = 3 e W₁ ∩ W₂ = {0}. Quanto vale W₁ + W₂?', 'Dimensione 5, quindi tutto R⁵.'], ['dim W₁ = dim W₂ = dim(W₁ + W₂). Che cosa concludi?', 'W₁ = W₂: ciascuno sta nella somma e ha la sua stessa dimensione.']]]
] },

'd10-2': { domanda: 'Se una trasformazione perde qualche direzione, quante ne restano all’arrivo?', pezzi: [
 ['p', 'Tutte le altre. Ogni direzione di partenza o viene schiacciata in 0 o produce qualcosa di nuovo all’arrivo. Il bilancio torna sempre.'],
 ['f', 'dim V = dim Ker(A) + dim Im(A)', [['dim V', 'le direzioni di <b>partenza</b>'], ['dim Ker(A)', 'quelle perse'], ['dim Im(A)', 'quelle che sopravvivono'], ['ipotesi', 'A : V → W lineare, V di dimensione finita']]],
 ['fig', figDim(), 'La dimensione di W non compare nella formula: conta da dove parti, non quanto è grande lo spazio di arrivo.'],
 ['idea', 'È una legge di conservazione delle direzioni: nessuna sparisce senza lasciare traccia, o sta nel nucleo o sta nell’immagine.'],
 ['h', 'Perché è vera'],
 ['passi', 'La dimostrazione', [['w₁ = A(v₁), …, w<sub>r</sub> = A(v<sub>r</sub>)', 'base di Im(A), con una partenza scelta per ciascuno'], ['u₁, …, u<sub>k</sub>', 'base di Ker(A)'], ['A(v) = λ₁w₁ + … + λ<sub>r</sub>w<sub>r</sub>', 'prendo v qualsiasi e guardo dove arriva'], ['v − (λ₁v₁ + … + λ<sub>r</sub>v<sub>r</sub>) ∈ Ker(A)', 'ha la stessa immagine: la differenza va in 0'], ['v ∈ ⟨v₁, …, v<sub>r</sub>, u₁, …, u<sub>k</sub>⟩', 'quindi v₁…, u₁… generano V'], ['Σλᵢvᵢ + Σµⱼuⱼ = 0 ⟹ Σλᵢwᵢ = 0', 'applico A: le u spariscono, le λ sono 0'], ['Σµⱼuⱼ = 0', 'restano le u, indipendenti: anche le µ sono 0'], ['dim V = r + k', 'ho una base di V: conto']]],
 ['p', 'Il cuore è il quarto passaggio: due vettori con la stessa immagine differiscono per un elemento del nucleo. È la stessa struttura W = p + W₀ che conosci dai sistemi.'],
 ['h', 'Con le matrici: tutto in una riduzione'],
 ['p', 'Per A(x) = ax con a di taglia s × t, una sola riduzione a scalini dà entrambe le basi.'],
 ['ul', ['<b>Nucleo</b>: risolvi ax = 0. Un vettore per ogni variabile libera.', '<b>Immagine</b>: prendi le colonne della matrice <b>originale</b> nelle posizioni dei pivot.', '<b>Controllo</b>: pivot + variabili libere = t, il numero di colonne.']],
 ['es', 'basi di nucleo e immagine (costruito)', 'a = [[1 −1 2 0; 2 −2 5 1; −1 1 0 2]], A : R⁴ → R³.', [
  ['[[1 −1 2 0; 0 0 1 1; 0 0 2 2]]', 'R₂ ← R₂ − 2R₁, R₃ ← R₃ + R₁'],
  ['[[1 −1 2 0; 0 0 1 1; 0 0 0 0]]', 'R₃ ← R₃ − 2R₂: pivot nelle colonne 1 e 3'],
  ['x₃ = −x₄', 'dalla seconda riga; x₂ e x₄ sono libere'],
  ['x₁ = x₂ − 2x₃ = x₂ + 2x₄', 'dalla prima'],
  ['x₂(1, 1, 0, 0) + x₄(2, 0, −1, 1)', 'separo i parametri: base del nucleo'],
  ['(1, 2, −1) e (2, 5, 0)', 'colonne 1 e 3 di a: base dell’immagine']],
  'Ker(A) = ⟨(1, 1, 0, 0), (2, 0, −1, 1)⟩, Im(A) = ⟨(1, 2, −1), (2, 5, 0)⟩. Bilancio: 2 + 2 = 4.'],
 ['p', 'Verifica il nucleo moltiplicando: per (2, 0, −1, 1) la seconda riga dà 4 − 5 + 1 = 0, la terza −2 + 2 = 0. Per l’immagine puoi controllare che la quarta colonna (0, 1, 2) sia una combinazione delle due scelte: −2(1, 2, −1) + (2, 5, 0) = (0, 1, 2).'],
 ['h', 'Perché le colonne originali'],
 ['p', 'Le colonne di a generano l’immagine, perché ax è la loro combinazione con dosi x₁, …, x<sub>t</sub>. Le mosse sulle righe conservano le relazioni fra le colonne, non le colonne stesse. La ridotta ti dice quali scegliere, poi torni ad a.'],
 ['p', 'Per il nucleo è l’opposto: le mosse sulle righe non cambiano le soluzioni, quindi puoi usare tranquillamente la ridotta.'],
 ['h', 'Usare il bilancio senza conti'],
 ['p', 'Se A : R⁵ → R³ è suriettiva, l’immagine ha dimensione 3 e il nucleo 5 − 3 = 2. Se A : R³ → R⁵ ha come nucleo una retta, l’immagine ha dimensione 3 − 1 = 2, un piano dentro R⁵. In entrambi i casi non sai quale sia A, ma sai quanto sono grandi i pezzi.'],
 ['err', 'Mettere nella formula la dimensione dello spazio di arrivo. In A : R⁴ → R³ il totale è 4. Altro errore frequente: prendere per l’immagine le colonne della ridotta. Qui daresti (1, 0, 0) e (2, 1, 0), cioè il piano z = 0, che non è l’immagine di A.'],
 ['ricorda', ['dim Ker + dim Im = dim del dominio.', 'Base del nucleo: una soluzione per ogni variabile libera.', 'Base dell’immagine: colonne originali con il pivot.', 'dim Im = numero di pivot.', 'Due vettori con la stessa immagine differiscono per un elemento del nucleo.']],
 ['prova', [['A : R⁶ → R² è suriettiva. Quanto vale dim Ker(A)?', '6 − 2 = 4.'], ['Può esistere A : R² → R³ con immagine tutto R³?', 'No: dim Im(A) ≤ 2.'], ['Una matrice 4 × 7 ha tre pivot. Dimensioni di nucleo e immagine?', 'Immagine 3, nucleo 7 − 3 = 4.']]]
] },

'd10-3': { domanda: 'Con un solo numero, puoi sapere se una trasformazione è invertibile?', pezzi: [
 ['p', 'Sì, se conosci anche le dimensioni di partenza e arrivo. Quel numero è il <b>rango</b>: quante direzioni sopravvivono.'],
 ['f', 'rank(A) := dim Im(A)', [['rank(A)', 'il rango di A, scritto anche rg(A)'], ['per una matrice', 'il numero di <b>pivot</b>'], ['limiti', '0 ≤ rank ≤ min(s, t): al più un pivot per riga e per colonna']]],
 ['p', 'Il rango di una matrice è il numero di colonne indipendenti. Non dipende da come riduci: è la dimensione dell’immagine, che esiste prima di ogni conto.'],
 ['h', 'Dal rango alle proprietà'],
 ['p', 'Per A : V → W con dimensioni finite, usa il bilancio dim V = dim Ker(A) + rank(A).'],
 ['tab', ['A è', 'se e solo se'], [['iniettiva', 'dim Ker(A) = 0, cioè rank(A) = dim V'], ['suriettiva', 'rank(A) = dim W'], ['isomorfismo', 'rank(A) = dim V = dim W']]],
 ['fig', figRango(), 'Le dimensioni da sole escludono già qualcosa. Il rango decide il resto.'],
 ['p', 'Se si parte da più dimensioni di quante ce ne siano all’arrivo, il nucleo non può essere nullo. Se si parte da meno, l’immagine non può essere tutto W. Solo con dimensioni uguali c’è speranza per un isomorfismo.'],
 ['h', 'A parità di dimensione basta metà'],
 ['f', 'se dim V = dim W:<br>iniettiva ⟺ suriettiva ⟺ isomorfismo', [['ipotesi', 'dimensioni finite e <b>uguali</b>'], ['motivo', 'dim Ker(A) = 0 ⟺ rank(A) = dim V = dim W']]],
 ['p', 'È il corrispettivo della regola «d vettori: indipendenti ⟺ generano». Per una matrice quadrata n × n si traduce così: è invertibile se e solo se ha n pivot, cioè se ax = 0 ha solo la soluzione nulla.'],
 ['idea', 'In uno spazio di dimensione finita non puoi perdere qualcosa e coprire comunque tutto. Se non butti nulla, arrivi ovunque.'],
 ['es', 'rango al variare di k (costruito)', 'a = [[1 2 1; 0 1 k; 1 1 0]]. Per quali k la trasformazione A : R³ → R³ è un isomorfismo? Che cosa succede negli altri casi?', [
  ['[[1 2 1; 0 1 k; 0 −1 −1]]', 'R₃ ← R₃ − R₁'],
  ['[[1 2 1; 0 1 k; 0 0 k−1]]', 'R₃ ← R₃ + R₂'],
  ['k ≠ 1: rango 3', 'tre pivot: isomorfismo'],
  ['k = 1: rango 2', 'la terza riga si annulla'],
  ['y = −z, x = −2y − z = z', 'nucleo per k = 1']],
  'Isomorfismo per ogni k ≠ 1. Per k = 1 il nucleo è la retta di (1, −1, 1) e l’immagine è il piano generato dalle prime due colonne, (1, 0, 1) e (2, 1, 1).'],
 ['p', 'Guarda il metodo: tieni il parametro fino in fondo e dividi i casi solo quando un pivot dipende da k. Non dividere mai per un’espressione con k senza aver prima escluso che sia zero.'],
 ['h', 'Rango e sistemi'],
 ['int', 'Con il linguaggio del rango i risultati sui sistemi si dicono in due righe. Il sistema ax = b è compatibile se e solo se la matrice [a | b] ha lo stesso rango di a: aggiungere la colonna b non deve creare un pivot nuovo. Se è compatibile, il numero di parametri liberi è t − rank(a). In molti libri è il teorema di Rouché-Capelli.'],
 ['p', 'È la traduzione di cose già viste: b sta nell’immagine quando è combinazione delle colonne, e le soluzioni hanno la forma del nucleo, che ha dimensione t − rank(a).'],
 ['h', 'Trasformazioni senza matrice'],
 ['p', 'Il rango si calcola anche senza matrice, contando nucleo o immagine, quello più facile. Prendi A(p) = (p(0), p(1), p(2)) sui polinomi di grado al massimo 2. Un polinomio di grado al massimo 2 con tre radici è nullo, quindi il nucleo è {0}. Partenza e arrivo hanno dimensione 3: A è un isomorfismo. Tradotto: esiste uno e un solo polinomio di grado al massimo 2 che assume tre valori assegnati in 0, 1 e 2.'],
 ['err', 'Usare «iniettiva ⟺ suriettiva» quando le dimensioni sono diverse. A(x, y) = (x, y, 0) da R² a R³ è iniettiva e non suriettiva. Altro errore: contare come rango il numero di righe non nulle della matrice <b>non ridotta</b>.'],
 ['ricorda', ['Rango = dim Im = numero di pivot.', 'Iniettiva: rango = dimensione di partenza.', 'Suriettiva: rango = dimensione di arrivo.', 'Isomorfismo: tutte e tre uguali.', 'Con dimensioni uguali basta controllare il nucleo.']],
 ['prova', [['Una matrice 3 × 5 ha rango 3. A è suriettiva? È iniettiva?', 'Suriettiva sì, su R³. Iniettiva no: il nucleo ha dimensione 2.'], ['Qual è il rango della matrice [[1 2 3; 2 4 6]]?', '1: la seconda riga è il doppio della prima, e le colonne sono tutte allineate.'], ['A : R⁴ → R⁴ manda due vettori diversi nello stesso punto. Può essere suriettiva?', 'No: non è iniettiva, e con dimensioni uguali le due proprietà vanno insieme.']]]
] },

'd10-4': { domanda: 'Quante informazioni servono per conoscere una trasformazione su infiniti vettori?', pezzi: [
 ['p', 'Tante quante la dimensione di partenza. Se sai dove finiscono i vettori di una base, la linearità decide tutto il resto.'],
 ['f', 'v = λ₁e₁ + … + λ<sub>d</sub>e<sub>d</sub> ⟹<br>A(v) = λ₁f₁ + … + λ<sub>d</sub>f<sub>d</sub>', [['E = (e₁, …, e<sub>d</sub>)', 'una base di V'], ['fᵢ = A(eᵢ)', 'le immagini assegnate, vettori di W'], ['λᵢ', 'coordinate di v: le <b>stesse</b> dosi prima e dopo']]],
 ['p', 'Vale anche nell’altro verso, ed è la parte utile per costruire. Puoi scegliere le immagini <b>come vuoi</b>, anche uguali fra loro o nulle: esiste una e una sola trasformazione lineare che le realizza.'],
 ['fig', figBase(), 'La base disegna una griglia. Decise le immagini, la griglia di arrivo è obbligata e ogni punto va nel punto corrispondente.'],
 ['ul', ['<b>Unica</b>, perché E genera: ogni v è combinazione, quindi il suo destino è fissato.', '<b>Esiste</b>, perché E è indipendente: le dosi di v sono uniche, non ci sono ordini contraddittori.']],
 ['idea', 'Una trasformazione lineare è un programma con d righe: una per ogni vettore della base. Il resto lo esegue la linearità.'],
 ['h', 'Se i vettori dati non sono una base'],
 ['tab', ['I vettori con immagine nota sono', 'Trasformazioni possibili'], [['una base', 'esattamente una'], ['indipendenti ma pochi', 'infinite: completi la base e scegli'], ['dipendenti', 'nessuna, oppure quelle compatibili']]],
 ['p', 'Nell’ultimo caso devi controllare che la relazione fra i vettori valga anche fra le immagini. Se v₃ = v₁ + v₂, deve essere A(v₃) = A(v₁) + A(v₂). Se i dati dicono altro, nessuna A lineare li rispetta.'],
 ['es', 'ricavare la formula (costruito)', 'A : R² → R³ con A(1, 1) = (2, 0, 1) e A(1, 2) = (3, 1, 1). Trova A(x, y). Può valere anche A(2, 3) = (5, 1, 1)?', [
  ['(1, 1) e (1, 2) non allineati', 'base di R²: A esiste ed è unica'],
  ['e₂ = (1, 2) − (1, 1)', 'ricavo la base canonica'],
  ['A(e₂) = (3, 1, 1) − (2, 0, 1) = (1, 1, 0)', 'stesse dosi sulle immagini'],
  ['A(e₁) = (2, 0, 1) − (1, 1, 0) = (1, −1, 1)', 'perché e₁ = (1, 1) − e₂'],
  ['A(x, y) = (x + y, −x + y, x)', 'colonne A(e₁) e A(e₂), poi leggo per righe'],
  ['(2, 3) = (1, 1) + (1, 2)', 'la sua immagine è già decisa']],
  'A(x, y) = (x + y, −x + y, x). A(2, 3) = (5, 1, 2), quindi il valore (5, 1, 1) è impossibile. Controllo: A(1, 2) = (3, 1, 1).'],
 ['p', 'In generale trovare e₁ ed e₂ come combinazioni dei vettori dati è un sistema. Qui si vedeva a occhio.'],
 ['h', 'Costruire su misura'],
 ['p', 'Vuoi A : R³ → R² con nucleo la retta di u = (1, 1, 1) e suriettiva. Prendi una base che contiene u, per esempio (u, e₁, e₂). Assegna A(u) = 0, A(e₁) = (1, 0), A(e₂) = (0, 1). Il teorema garantisce che esiste. Poiché e₃ = u − e₁ − e₂, trovi A(e₃) = (−1, −1) e la formula A(x, y, z) = (x − z, y − z). In (1, 1, 1) vale (0, 0), come volevi.'],
 ['p', 'È il metodo per tutti i problemi del tipo «trova una trasformazione con questo nucleo e questa immagine»: base del nucleo, completi, assegni. Prima controlla il bilancio: qui 1 + 2 = 3.'],
 ['h', 'Basi e isomorfismi'],
 ['f', 'A isomorfismo ⟺ A(e₁), …, A(e<sub>d</sub>) è una base di W', [['generano W', 'corrisponde ad A suriettiva'], ['indipendenti', 'corrisponde ad A iniettiva'], ['E', 'basta controllare su <b>una</b> base di V']]],
 ['p', 'L’iniettività si legge così: se λ₁A(e₁) + … + λ<sub>d</sub>A(e<sub>d</sub>) = 0, allora A(λ₁e₁ + …) = 0. Se il nucleo è {0}, la combinazione è nulla e le dosi sono 0. Nell’esempio le due immagini sono indipendenti ma non generano R³: A è iniettiva e non è un isomorfismo.'],
 ['err', 'Contare le condizioni senza guardare i vettori. Tre immagini assegnate in R³ definiscono A solo se i tre vettori di partenza sono indipendenti. Se non lo sono, o le richieste si contraddicono, o ti manca ancora un’informazione.'],
 ['ricorda', ['Le immagini di una base determinano A.', 'Si possono scegliere liberamente, anche nulle o ripetute.', 'Vettori dipendenti: controlla che le relazioni passino alle immagini.', 'Per un nucleo assegnato: base del nucleo, completa, manda in 0.', 'Isomorfismo ⟺ una base va in una base.']],
 ['prova', [['A(e₁) = A(e₂) = (1, 1) da R² a R². Qual è il nucleo?', 'La retta di (1, −1): A(x, y) = (x + y)(1, 1).'], ['Conosci A su tre vettori indipendenti di R⁴. Quante A sono possibili?', 'Infinite: puoi scegliere l’immagine di un quarto vettore. Se W = {0} ce n’è una sola.'], ['Due trasformazioni lineari coincidono su un insieme di generatori. Sono uguali?', 'Sì: ogni v è combinazione di quei vettori, con le stesse dosi per entrambe.']]]
] },

'd10-5': { domanda: 'Come diventa una matrice una trasformazione fra spazi qualsiasi?', pezzi: [
 ['p', 'Con R<sup>t</sup> la regola era: colonna j uguale immagine di e<sub>j</sub>. Fra spazi qualsiasi l’immagine è un polinomio, una funzione, un vettore astratto: non puoi scriverla in colonna. Puoi però scrivere le sue <b>coordinate</b>, se hai scelto una base all’arrivo.'],
 ['f', 'A(e<sub>j</sub>) = A<sub>1j</sub>f₁ + … + A<sub>sj</sub>f<sub>s</sub><br>m<sub>F,E</sub>(A) = [A<sub>ij</sub>]', [['E = (e₁, …, e<sub>t</sub>)', 'base ordinata di <b>partenza</b>'], ['F = (f₁, …, f<sub>s</sub>)', 'base ordinata di <b>arrivo</b>'], ['colonna j', 'coordinate in F di A(e<sub>j</sub>)'], ['taglia', 's × t = (dim W) × (dim V)']]],
 ['fig', figColonna(), 'Una colonna alla volta: prendi un vettore di E, trasformalo, scrivi il risultato nella base F.'],
 ['p', 'Nella notazione delle note gli indici si leggono da secondo a primo: m<sub>F,E</sub> va <b>da E a F</b>. È scomodo le prime volte, poi diventa utile: quando comporrai due trasformazioni le basi vicine dovranno coincidere.'],
 ['h', 'Il procedimento'],
 ['ul', ['Calcola A(e₁), A(e₂), … con la formula di A.', 'Per ognuno trova le coordinate nella base F: un sistema per vettore.', 'Metti ogni lista di coordinate in <b>colonna</b>, nell’ordine di E.']],
 ['es', 'basi non canoniche (costruito)', 'A(x, y) = (2x + y, x − y), E = ((1, 0), (1, 1)), F = ((1, 1), (1, 0)). Trova m<sub>F,E</sub>(A).', [
  ['A(1, 0) = (2, 1)', 'primo vettore di E'],
  ['(2, 1) = 1(1, 1) + 1(1, 0)', 'coordinate in F: (1, 1)'],
  ['A(1, 1) = (3, 0)', 'secondo vettore di E'],
  ['(3, 0) = 0(1, 1) + 3(1, 0)', 'coordinate in F: (0, 3)'],
  ['m<sub>F,E</sub>(A) = [[1 0; 1 3]]', 'le due liste in colonna']],
  'm<sub>F,E</sub>(A) = [[1 0; 1 3]]. Nelle basi canoniche la stessa A ha matrice [[2 1; 1 −1]]: cambiano i numeri, non la trasformazione.'],
 ['p', 'Quando E e F sono entrambe canoniche ritrovi la regola di sempre: le coordinate di un vettore di R<sup>s</sup> nella base canonica sono le sue componenti.'],
 ['h', 'Una base scelta bene'],
 ['p', 'Poter scegliere le basi non è una complicazione, è un vantaggio. Prendi la riflessione rispetto alla retta y = x, cioè A(x, y) = (y, x).'],
 ['es', 'riflessione semplificata (costruito)', 'Scrivi la matrice di A(x, y) = (y, x) nella base canonica e nella base E = ((1, 1), (1, −1)), usata in partenza e in arrivo.', [
  ['[[0 1; 1 0]]', 'canonica: e₁ ed e₂ si scambiano'],
  ['A(1, 1) = (1, 1)', 'sta sulla retta: fermo, coordinate (1, 0)'],
  ['A(1, −1) = (−1, 1) = −(1, −1)', 'perpendicolare alla retta: cambia verso, coordinate (0, −1)']],
  'm<sub>E,E</sub>(A) = [[1 0; 0 −1]]: una matrice diagonale. Si legge a colpo d’occhio che cosa fa A.'],
 ['idea', 'La matrice è una fotografia della trasformazione, le basi sono il punto di vista. Trovare il punto di vista che rende la matrice diagonale sarà il tema del secondo semestre.'],
 ['h', 'Fra spazi di polinomi'],
 ['p', 'Prendi A(p) = x · p, dai polinomi di grado al massimo 1 a quelli di grado al massimo 2, con basi E = (1, x) e F = (1, x, x²). Si ha A(1) = x, di coordinate (0, 1, 0), e A(x) = x², di coordinate (0, 0, 1). La matrice è [[0 0; 1 0; 0 1]], di taglia 3 × 2: tre righe perché l’arrivo ha dimensione 3, due colonne perché la partenza ha dimensione 2. Il rango è 2, quindi A è iniettiva: moltiplicare per x non annulla nessun polinomio non nullo.'],
 ['p', 'È questo il guadagno. Nucleo, immagine e rango di una trasformazione qualsiasi si calcolano con Gauss sulla sua matrice. Alla fine ricordati di tradurre le coordinate in vettori dello spazio vero.'],
 ['err', 'Scrivere in colonna A(e<sub>j</sub>) senza convertirlo in F. Nel primo esempio (2, 1) e (3, 0) sono le immagini nella base canonica, non le colonne cercate. Altro errore: mettere le coordinate in riga, ottenendo la matrice con righe e colonne scambiate.'],
 ['ricorda', ['Colonna j = coordinate in F di A(e<sub>j</sub>).', 'm<sub>F,E</sub>: da E, base di partenza, a F, base di arrivo.', 'Taglia: dim W righe, dim V colonne.', 'Basi canoniche: la matrice di sempre.', 'Cambiando basi cambia la matrice, non la trasformazione.']],
 ['prova', [['Qual è la matrice dell’identità di V nella base E, usata in partenza e in arrivo?', 'La matrice identità: ogni e<sub>j</sub> ha coordinate con un 1 al posto j.'], ['A va da uno spazio di dimensione 4 a uno di dimensione 2. Taglia della matrice?', '2 × 4.'], ['Se f₁ = A(e₁) e f₂ = A(e₂) sono una base di W, com’è m<sub>F,E</sub>(A)?', 'L’identità 2 × 2: le basi sono scelte apposta.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
