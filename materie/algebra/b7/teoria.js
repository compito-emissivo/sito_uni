/* Teoria del Blocco 7 di algebra · settimana 11 (matrici e coordinate, Hom(V, W), prodotto, inversa, cambiamento di base).
   Fonti: note di D'Adderio p. 63-71, appunti di Edoardo p. 84-91.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function box(x, y, w, t, c) { return T.riq(x, y, w, 34, { c: c, r: 7 }) + s(x + w / 2, y + 22, t, { a: 'middle', c: c, b: 1 }); }
function figCoord() {
 return T.svg(334, 206, 'Quadrato: sopra i vettori, sotto le liste di coordinate. Le due strade portano allo stesso punto.', box(16, 22, 92, 'x in V', C.p) + box(226, 22, 92, 'A(x) in W', C.p) + box(16, 138, 92, 'x in Rᵗ', C.ok) + box(226, 138, 92, 'x′ in Rˢ', C.ok) + F(112, 39, 222, 39, C.p) + F(112, 155, 222, 155, C.ok) + F(62, 60, 62, 134, C.tx) + F(272, 60, 272, 134, C.tx) + s(167, 30, 'A', { a: 'middle', c: C.p, b: 1 }) + s(167, 178, 'per la matrice', { a: 'middle', c: C.ok, b: 1 }) + s(72, 101, 'base E', {}) + s(262, 101, 'base F', { a: 'end' }) + s(167, 200, 'sopra i vettori, sotto i numeri', { a: 'middle' }));
}
function figHom() {
 var h = '', i, j, x, y, k = 0, n = ['A₁₁', 'A₁₂', 'A₁₃', 'A₂₁', 'A₂₂', 'A₂₃'];
 for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) { x = 92 + j * 54; y = 44 + i * 44; h += T.riq(x, y, 48, 38, { c: C.p, r: 6 }) + s(x + 24, y + 24, n[k++], { a: 'middle', c: C.p, b: 1 }); }
 return T.svg(334, 176, 'Una trasformazione da uno spazio di dimensione tre a uno di dimensione due si regola con sei manopole.', h + s(170, 30, 't = 3 colonne', { a: 'middle' }) + s(82, 90, 's = 2 righe', { a: 'end' }) + s(170, 158, '6 numeri liberi: dim Hom(V, W) = 6', { a: 'middle', b: 1 }));
}
function figComp() {
 return T.svg(334, 156, 'B porta da U a V, A porta da V a W: la composizione salta da U a W.', T.riq(8, 20, 66, 60, { c: C.p, r: 12 }) + T.riq(134, 20, 66, 60, { c: C.s, r: 12 }) + T.riq(260, 20, 66, 60, { c: C.ok, r: 12 }) + s(41, 55, 'U', { a: 'middle', c: C.p, b: 1 }) + s(167, 55, 'V', { a: 'middle', c: C.s, b: 1 }) + s(293, 55, 'W', { a: 'middle', c: C.ok, b: 1 }) + F(78, 50, 130, 50, C.tx) + F(204, 50, 256, 50, C.tx) + s(104, 42, 'B', { a: 'middle', b: 1 }) + s(230, 42, 'A', { a: 'middle', b: 1 }) + s(104, 70, 't × u', { a: 'middle' }) + s(230, 70, 's × t', { a: 'middle' }) + L(41, 84, 41, 104, C.d) + L(41, 104, 293, 104, C.d) + F(293, 104, 293, 84, C.d) + s(167, 124, 'A ∘ B: prima B, poi A', { a: 'middle', c: C.d, b: 1 }) + s(167, 146, 'matrice ab, taglia s × u', { a: 'middle' }));
}
function figOrdine() {
 var d = function (alt, v1, v2, v3, t, n2) { return U.piano(190, 178, 92, 112, 32, alt, function (p) { return U.fr(p(0, 0), p(v1[0], v1[1]), C.p) + U.li(p(v1[0], v1[1]), p(v2[0], v2[1]), C.mu, 1, 1) + U.fr(p(0, 0), p(v2[0], v2[1]), C.s) + U.fr(p(0, 0), p(v3[0], v3[1]), C.ok) + U.tx(p(v1[0], v1[1]), 4, -7, 'x', { a: 'middle', c: C.p, b: 1 }) + s(95, 172, t, { a: 'middle', b: 1 }) + n2(p); }, 28); };
 return [d('Prima proietto sull’asse x, poi ruoto: arrivo sull’asse y.', [2, 1], [2, 0], [0, 2], 'proietto, poi ruoto', function (p) { return U.tx(p(2, 0), -4, 18, '1°', { a: 'middle', c: C.s, b: 1 }) + U.tx(p(0, 2), -12, 8, '2°', { a: 'end', c: C.ok, b: 1 }); }), d('Prima ruoto, poi proietto: arrivo sull’asse x.', [2, 1], [-1, 2], [-1, 0], 'ruoto, poi proietto', function (p) { return U.tx(p(-1, 2), -8, -2, '1°', { a: 'end', c: C.s, b: 1 }) + U.tx(p(-1, 0), -4, 18, '2°', { a: 'middle', c: C.ok, b: 1 }); })];
}
function figInv() {
 return T.svg(334, 150, 'A porta da V a W, la sua inversa riporta indietro: un giro completo non cambia nulla.', T.riq(14, 34, 92, 64, { c: C.p, r: 14 }) + T.riq(228, 34, 92, 64, { c: C.ok, r: 14 }) + s(60, 62, 'V', { a: 'middle', c: C.p, b: 1 }) + s(60, 84, 'base E', { a: 'middle' }) + s(274, 62, 'W', { a: 'middle', c: C.ok, b: 1 }) + s(274, 84, 'base F', { a: 'middle' }) + F(110, 52, 224, 52, C.p) + F(224, 82, 110, 82, C.ok) + s(167, 42, 'a', { a: 'middle', c: C.p, b: 1 }) + s(167, 102, 'a⁻¹', { a: 'middle', c: C.ok, b: 1 }) + s(167, 138, 'andata e ritorno: nessun cambiamento', { a: 'middle' }));
}
function figGauss() {
 var b = function (x, y, t1, c1, t2, c2) { return T.riq(x, y, 58, 48, { c: c1, r: 6 }) + T.riq(x + 58, y, 58, 48, { c: c2, r: 6 }) + s(x + 29, y + 30, t1, { a: 'middle', c: c1, b: 1 }) + s(x + 87, y + 30, t2, { a: 'middle', c: c2, b: 1 }); };
 return T.svg(334, 128, 'A sinistra la matrice diventa identità; a destra l’identità diventa l’inversa.', b(8, 26, 'a', C.p, 'I', C.mu) + b(210, 26, 'I', C.mu, 'a⁻¹', C.ok) + F(130, 50, 204, 50, C.tx) + s(167, 40, 'Gauss', { a: 'middle', b: 1 }) + s(167, 108, 'stesse mosse sulle due metà', { a: 'middle' }));
}
function figCambio() {
 return U.piano(334, 236, 60, 196, 34, 'Lo stesso vettore: quattro e cinque sulla griglia canonica, due e uno sulla griglia storta di F.', function (p) {
  var h = '', i, q = function (a, b) { return p(a + 2 * b, a + 3 * b); };
  h += U.li(q(1, 0), q(1, 1), C.mu, 1, 1) + U.li(q(0, 1), q(2, 1), C.mu, 1, 1) + U.li(q(2, 0), q(2, 1), C.mu, 1, 1) + U.li(q(0, 0), q(2, 0), C.mu, 1, 1);
  return h + U.fr(p(0, 0), p(4, 5), C.ok) + U.fr(p(0, 0), p(1, 1), C.p) + U.fr(p(0, 0), p(2, 3), C.s) + U.tx(p(1, 1), 10, 12, 'f₁', { c: C.p, b: 1 }) + U.tx(p(2, 3), -8, -4, 'f₂', { a: 'end', c: C.s, b: 1 }) + U.tx(p(4, 5), 10, 4, 'v', { c: C.ok, b: 1 }) + s(202, 116, 'in E: (4, 5)', {}) + s(202, 140, 'in F: (2, 1)', { b: 1 });
 });
}
function figSchema() {
 return T.svg(334, 196, 'Dalle coordinate in F sali con b, applichi la matrice in E, scendi con l’inversa di b.', box(8, 22, 106, 'coord. in E', C.p) + box(220, 22, 106, 'coord. in E', C.p) + box(8, 128, 106, 'coord. in F', C.s) + box(220, 128, 106, 'coord. in F', C.s) + F(118, 39, 216, 39, C.p) + F(118, 145, 216, 145, C.s, 1) + F(61, 124, 61, 60, C.tx) + F(273, 60, 273, 124, C.tx) + s(167, 30, 'm(A) in E', { a: 'middle', c: C.p, b: 1 }) + s(167, 168, 'm(A) in F', { a: 'middle', c: C.s, b: 1 }) + s(72, 97, '1°: b', { b: 1 }) + s(262, 97, '3°: b⁻¹', { a: 'end', b: 1 }) + s(167, 56, '2°', { a: 'middle', b: 1 }) + s(167, 190, 'tre passi al posto di uno', { a: 'middle' }));
}

SITO.teoria('algebra', 'b7', U.V({
'd11': { filo: 'Scelte le basi, l’algebra delle trasformazioni diventa algebra delle matrici. Applicare diventa moltiplicare per una colonna, comporre diventa moltiplicare fra loro due matrici, tornare indietro diventa calcolare l’inversa. L’ultima unità risponde alla domanda rimasta aperta: che cosa succede alla matrice quando cambi base.' },

'd11-1': { domanda: 'La matrice moltiplica il vettore o la lista delle sue coordinate?', pezzi: [
 ['p', 'La lista delle coordinate. Un polinomio non si può moltiplicare per una matrice, tre numeri in colonna sì. La matrice prende le dosi di x nella base di partenza e restituisce le dosi di A(x) nella base di arrivo.'],
 ['f', 'x′ = m<sub>F,E</sub>(A) · x<br>x′ᵢ = A<sub>i1</sub>x₁ + … + A<sub>it</sub>x<sub>t</sub>', [['x', 'colonna delle coordinate del vettore nella base <b>E</b>'], ['x′', 'colonna delle coordinate di A(x) nella base <b>F</b>'], ['m<sub>F,E</sub>(A)', 'matrice s × t: la colonna j contiene le coordinate in F di A(e<sub>j</sub>)']]],
 ['p', 'Come nelle note, la stessa lettera x indica il vettore e la colonna delle sue coordinate. Quando c’è rischio di confondersi conviene scrivere [x]<sub>E</sub> per la colonna: la formula diventa [A(x)]<sub>F</sub> = m<sub>F,E</sub>(A) · [x]<sub>E</sub>.'],
 ['fig', figCoord(), 'Due strade per lo stesso risultato: applicare A ai vettori, oppure passare alle coordinate e usare la matrice.'],
 ['h', 'Perché funziona'],
 ['passi', 'Dalla linearità ai numeri', [['x = Σ<sub>j</sub> x<sub>j</sub>e<sub>j</sub>', 'scrivo x nella base di partenza'], ['A(x) = Σ<sub>j</sub> x<sub>j</sub>A(e<sub>j</sub>)', 'A è lineare: stesse dosi'], ['A(e<sub>j</sub>) = Σᵢ A<sub>ij</sub>fᵢ', 'definizione della colonna j'], ['A(x) = Σᵢ (Σ<sub>j</sub> A<sub>ij</sub>x<sub>j</sub>) fᵢ', 'raccolgo ogni fᵢ'], ['x′ᵢ = Σ<sub>j</sub> A<sub>ij</sub>x<sub>j</sub>', 'le coordinate in F sono uniche: posso confrontare']]],
 ['p', 'Il prodotto è quello già visto: combini le colonne con dosi x₁, …, x<sub>t</sub>. Non c’è nessuna regola nuova da imparare, solo un’interpretazione più ampia.'],
 ['es', 'le due strade a confronto (costruito)', 'A(x, y) = (2x + y, x − y), E = ((1, 0), (1, 1)), F = ((1, 1), (1, 0)), con matrice m<sub>F,E</sub>(A) = [[1 0; 1 3]]. Calcola A(5, 2) in due modi.', [
  ['A(5, 2) = (12, 3)', 'strada diretta, con la formula'],
  ['(5, 2) = 3(1, 0) + 2(1, 1)', 'coordinate in E: (3, 2)'],
  ['[[1 0; 1 3]][[3; 2]] = [[3; 9]]', 'applico la matrice: coordinate in F'],
  ['3(1, 1) + 9(1, 0) = (12, 3)', 'ricostruisco il vettore']],
  'A(5, 2) = (12, 3) per entrambe le strade. La colonna (3, 9) non è il risultato: sono le dosi per costruirlo con F.'],
 ['idea', 'Traduci, calcola, ritraduci. Le basi sono i due dizionari, uno all’ingresso e uno all’uscita.'],
 ['h', 'Un caso senza numeri in partenza'],
 ['p', 'La derivata va dai polinomi di grado al massimo 2 a quelli di grado al massimo 1. Con E = (1, x, x²) e F = (1, x) si ha D(1) = 0, D(x) = 1, D(x²) = 2x. Le colonne sono (0, 0), (1, 0), (0, 2).'],
 ['es', 'derivare con una matrice (costruito)', 'Usa la matrice per derivare p(x) = 4 − 3x + 5x².', [
  ['[[0 1 0; 0 0 2]]', 'matrice di D: due righe, tre colonne'],
  ['(4, −3, 5)', 'coordinate di p in E'],
  ['[[0 1 0; 0 0 2]][[4; −3; 5]] = [[−3; 10]]', 'prodotto riga per colonna'],
  ['−3 · 1 + 10 · x', 'ritraduco con la base F']],
  'p′(x) = −3 + 10x. Anche nucleo e immagine si leggono dalla matrice: prima colonna nulla, quindi le costanti vanno in 0.'],
 ['p', 'Per nucleo e immagine vale la stessa cautela. Se risolvi m<sub>F,E</sub>(A) · x = 0, ottieni le coordinate in E degli elementi del nucleo, e devi ricostruire i vettori. Le colonne con pivot danno invece le coordinate in F di una base dell’immagine.'],
 ['err', 'Dare in pasto alla matrice le componenti canoniche quando la base di partenza è un’altra. Nel primo esempio [[1 0; 1 3]] applicata a (5, 2) dà (5, 11), che non è né A(5, 2) né le sue coordinate.'],
 ['ricorda', ['x′ = m<sub>F,E</sub>(A) · x agisce sulle coordinate.', 'Ingresso in base E, uscita in base F.', 'La prova usa linearità e unicità delle coordinate.', 'Traduci, moltiplica, ritraduci.', 'Con basi canoniche coordinate e componenti coincidono.']],
 ['prova', [['Quali sono le coordinate in E del vettore e₂?', '(0, 1, 0, …, 0). La matrice le trasforma nella sua seconda colonna.'], ['La matrice della derivata vista sopra può essere invertibile?', 'No: è 2 × 3. Infatti la derivata annulla le costanti.'], ['m<sub>F,E</sub>(A) · x = 0 ha solo la soluzione nulla. Che cosa sai di A?', 'È iniettiva: solo il vettore di coordinate tutte nulle va in 0.']]]
] },

'd11-2': { domanda: 'Si possono sommare due trasformazioni, come se fossero vettori?', pezzi: [
 ['p', 'Sì. Applichi entrambe allo stesso v e sommi i risultati. L’insieme delle trasformazioni lineari da V a W diventa così uno spazio vettoriale, i cui elementi sono trasformazioni.'],
 ['f', '(A + B)(v) := A(v) + B(v)<br>(λA)(v) := λA(v)', [['Hom(V, W)', 'insieme delle trasformazioni <b>lineari</b> V → W'], ['somma', 'si fa in W, dove stanno A(v) e B(v)'], ['vettore nullo', 'la trasformazione che manda tutto in 0']]],
 ['p', 'Serve controllare che A + B sia ancora lineare. Lo è: (A + B)(v + w) = A(v) + A(w) + B(v) + B(w), e riordinando trovi (A + B)(v) + (A + B)(w). Con λ è uguale. Gli otto assiomi passano da W a Hom(V, W) senza sorprese.'],
 ['p', 'Se V = W gli elementi di Hom(V, V) si chiamano <b>operatori</b> di V, o endomorfismi.'],
 ['h', 'La traduzione in matrici'],
 ['f', 'm<sub>F,E</sub>(A + B) = m<sub>F,E</sub>(A) + m<sub>F,E</sub>(B)<br>m<sub>F,E</sub>(λA) = λ m<sub>F,E</sub>(A)', [['ipotesi', '<b>stesse</b> basi E e F per tutte le matrici'], ['motivo', 'le coordinate di una somma sono la somma delle coordinate']]],
 ['p', 'La funzione che a ogni A associa la sua matrice è quindi lineare. Le note aggiungono di più (Proposizione 11.1): è un <b>isomorfismo</b> fra Hom(V, W) e M<sub>s×t</sub>(R).'],
 ['ul', ['<b>Iniettiva</b>: la matrice dice dove va ogni vettore di E, quindi determina A.', '<b>Suriettiva</b>: data una matrice qualsiasi, le sue colonne sono immagini scelte per i vettori di E, e una trasformazione che le realizza esiste sempre.']],
 ['fig', figHom(), 'Con t = 3 e s = 2 ogni trasformazione è fissata da sei numeri, uno per casella.'],
 ['f', 'dim Hom(V, W) = dim V · dim W', [['ipotesi', 'V e W di dimensione finita'], ['motivo', 'isomorfo a M<sub>s×t</sub>(R), che ha s · t caselle']]],
 ['p', 'Una base di Hom(V, W) è fatta dalle trasformazioni con una sola casella uguale a 1. Ognuna prende un vettore di E, lo manda in un vettore di F e annulla gli altri. Ogni A è una combinazione di questi pezzi elementari.'],
 ['idea', 'Le matrici non sono solo una scrittura comoda delle trasformazioni: scelte le basi, sono la loro copia perfetta. Quello che dimostri di qua vale di là.'],
 ['es', 'combinare due trasformazioni (costruito)', 'A(x, y) = (x + 2y, y), B(x, y) = (x − y, 3x). Trova la matrice canonica di A + 3B e calcola il suo valore in (1, 1).', [
  ['a = [[1 2; 0 1]], b = [[1 −1; 3 0]]', 'leggo i coefficienti'],
  ['a + 3b = [[4 −1; 9 1]]', 'casella per casella'],
  ['[[4 −1; 9 1]][[1; 1]] = [[3; 10]]', 'applico'],
  ['A(1, 1) + 3B(1, 1) = (3, 1) + 3(0, 3) = (3, 10)', 'controllo con la definizione']],
  'Matrice [[4 −1; 9 1]], cioè (A + 3B)(x, y) = (4x − y, 9x + y). In (1, 1) vale (3, 10).'],
 ['h', 'Sottospazi di trasformazioni'],
 ['p', 'Dato che Hom(V, W) è uno spazio vettoriale, puoi cercarne i sottospazi. Per esempio, le trasformazioni che annullano un vettore fissato u formano un sottospazio: se A(u) = 0 e B(u) = 0, anche (A + B)(u) = 0 e (λA)(u) = 0.'],
 ['es', 'dimensione di un sottospazio di Hom (costruito)', 'Quante dimensioni ha l’insieme degli operatori di R² che annullano u = (1, 1)?', [
  ['[[p q; r z]]', 'matrice generica in base canonica'],
  ['p + q = 0 e r + z = 0', 'condizione: la matrice manda (1, 1) in 0'],
  ['[[p −p; r −r]]', 'restano liberi p e r'],
  ['p[[1 −1; 0 0]] + r[[0 0; 1 −1]]', 'separo i parametri: due matrici indipendenti']],
  'Dimensione 2. Conferma senza conti: completa u a una base (u, w); A(u) è obbligata, A(w) è un vettore libero di R².'],
 ['p', 'Attenzione: gli isomorfismi <b>non</b> formano un sottospazio. Id e −Id sono isomorfismi, la loro somma è la trasformazione nulla.'],
 ['err', 'Sommare matrici scritte in basi diverse. Il risultato è una matrice, ma non quella di A + B. Prima riporta tutto alle stesse basi.'],
 ['ricorda', ['Somma e multiplo in Hom(V, W) si definiscono valore per valore.', 'A basi fissate, alla somma corrisponde la somma delle matrici.', 'm<sub>F,E</sub> è un isomorfismo con M<sub>s×t</sub>(R).', 'dim Hom(V, W) = dim V · dim W.', 'Operatore = trasformazione lineare da V a V.']],
 ['prova', [['Che cos’è Hom(V, R) se dim V = 4?', 'Le trasformazioni lineari da V a R: spazio di dimensione 4, matrici con una sola riga.'], ['Le trasformazioni suriettive formano un sottospazio di Hom(V, W)?', 'No, se W ≠ {0}: manca la trasformazione nulla.'], ['Cinque operatori di R² possono essere indipendenti?', 'No: Hom(R², R²) ha dimensione 4.']]]
] },

'd11-3': { domanda: 'Perché le matrici si moltiplicano in quel modo così strano?', pezzi: [
 ['p', 'Perché il prodotto è costruito per rappresentare la composizione: prima una trasformazione, poi l’altra. Una regola «casella per casella» sarebbe più semplice, ma non corrisponderebbe a niente di utile.'],
 ['fig', figComp(), 'Si legge da secondo a primo: in A ∘ B, e quindi in ab, agisce per prima B.'],
 ['f', '(ab)<sub>ij</sub> := a<sub>i1</sub>b<sub>1j</sub> + … + a<sub>it</sub>b<sub>tj</sub>', [['a', 'taglia s × <b>t</b>'], ['b', 'taglia <b>t</b> × u'], ['ab', 'taglia s × u'], ['(ab)<sub>ij</sub>', 'riga i di a per colonna j di b'], ['condizione', 'colonne di a = righe di b, altrimenti ab non esiste']]],
 ['f', 'm<sub>F,D</sub>(A ∘ B) = m<sub>F,E</sub>(A) · m<sub>E,D</sub>(B)', [['B : U → V', 'basi D e E'], ['A : V → W', 'basi E e F'], ['E', 'la base di mezzo deve essere la <b>stessa</b>']]],
 ['h', 'Da dove viene la formula'],
 ['passi', 'La colonna j di A ∘ B', [['B(d<sub>j</sub>) = Σ<sub>k</sub> B<sub>kj</sub>e<sub>k</sub>', 'colonna j di b'], ['A(B(d<sub>j</sub>)) = Σ<sub>k</sub> B<sub>kj</sub>A(e<sub>k</sub>)', 'A è lineare'], ['A(e<sub>k</sub>) = Σᵢ A<sub>ik</sub>fᵢ', 'colonna k di a'], ['Σᵢ (Σ<sub>k</sub> A<sub>ik</sub>B<sub>kj</sub>) fᵢ', 'raccolgo: la dose di fᵢ è riga i per colonna j']]],
 ['idea', 'La colonna j di ab è a applicata alla colonna j di b. Per moltiplicare due matrici basta saper moltiplicare una matrice per una colonna, tante volte quante sono le colonne di b.'],
 ['es', 'un prodotto nei due ordini (costruito)', 'a = [[1 2; 0 1; 3 −1]], b = [[2 0 1; 1 −1 4]]. Calcola ab e ba.', [
  ['(3 × 2)(2 × 3) = 3 × 3', 'ab esiste'],
  ['1 · 2 + 2 · 1 = 4', 'casella 1,1: prima riga di a, prima colonna di b'],
  ['ab = [[4 −2 9; 1 −1 4; 5 1 −1]]', 'tutte le caselle allo stesso modo'],
  ['(2 × 3)(3 × 2) = 2 × 2', 'anche ba esiste, ma con un’altra taglia'],
  ['ba = [[5 3; 13 −3]]', 'per esempio 2 · 1 + 0 · 0 + 1 · 3 = 5']],
  'I due prodotti esistono entrambi e non hanno nemmeno la stessa taglia.'],
 ['h', 'L’ordine conta'],
 ['p', 'Anche con matrici quadrate, in generale ab ≠ ba. Il motivo è geometrico: fare due azioni in ordine diverso porta in posti diversi. Prendi la proiezione sull’asse x, di matrice p = [[1 0; 0 0]], e la rotazione antioraria di 90°, di matrice r = [[0 −1; 1 0]].'],
 ['fig', figOrdine(), 'Stesso vettore x = (2, 1), stesse due azioni, ordine scambiato. I numeri 1° e 2° segnano le tappe.'],
 ['p', 'Proiettare e poi ruotare dà la matrice rp = [[0 0; 1 0]]; ruotare e poi proiettare dà pr = [[0 −1; 0 0]]. Applicate a (2, 1) danno (0, 2) e (−1, 0). La prima azione è sempre quella scritta <b>più vicino al vettore</b>.'],
 ['h', 'Che cosa resta vero'],
 ['ul', ['(ab)c = a(bc): entrambe sono «prima c, poi b, poi a».', 'a(b + b′) = ab + ab′ e (a + a′)b = ab + a′b.', 'λ(ab) = (λa)b = a(λb).', 'Ia = a e bI = b, con I della taglia adatta.']],
 ['p', 'L’associatività è pesante da controllare con gli indici, ma con le trasformazioni è immediata. È un buon esempio di quanto convenga ricordare che cosa rappresentano le matrici.'],
 ['p', 'Altre abitudini dei numeri invece cadono. Da ab = 0 non puoi concludere che a o b sia nulla. Da ab = ac non puoi cancellare a. E (a + b)² = a² + ab + ba + b², dove ab + ba non diventa 2ab se le due matrici non commutano.'],
 ['err', 'Scrivere le matrici nell’ordine in cui le azioni avvengono. «Prima B, poi A» è ab, non ba. Altro errore: moltiplicare casella per casella, che è la regola della somma applicata al prodotto.'],
 ['ricorda', ['(s × t)(t × u) = s × u: i numeri interni devono coincidere.', 'Casella ij = riga i per colonna j.', 'ab rappresenta A ∘ B: agisce prima b.', 'In generale ab ≠ ba.', 'Associatività e distributività valgono; la cancellazione no.']],
 ['prova', [['a è 4 × 2 e b è 2 × 5. Quali prodotti esistono?', 'ab, di taglia 4 × 5. ba no: 5 ≠ 4.'], ['Che cosa succede moltiplicando a per una matrice con una colonna nulla, ab?', 'Anche ab ha nulla quella colonna: è a applicata alla colonna nulla.'], ['Quando vale (a + b)(a − b) = a² − b²?', 'Quando ab = ba. Il prodotto dà a² − ab + ba − b².']]]
] },

'd11-4': { domanda: 'Che cosa vuol dire «dividere» per una matrice?', pezzi: [
 ['p', 'Vuol dire annullarne l’effetto. Se a rappresenta un’azione, a<sup>−1</sup> rappresenta il ritorno. Non sempre esiste: se l’azione ha schiacciato qualcosa, nessuno può ricostruirlo.'],
 ['f', 'a a<sup>−1</sup> = I = a<sup>−1</sup> a', [['a', 'matrice <b>quadrata</b> n × n'], ['I', 'matrice identità: 1 sulla diagonale, 0 altrove'], ['a<sup>−1</sup>', 'l’inversa; se esiste a si dice <b>invertibile</b>']]],
 ['fig', figInv(), 'L’inversa va da W a V, quindi anche le basi si scambiano.'],
 ['p', 'L’inversa, se c’è, è una sola. Se b e c funzionano entrambe, b = bI = b(ac) = (ba)c = Ic = c. Hai usato soltanto l’associatività.'],
 ['h', 'Quando esiste'],
 ['p', 'Una matrice quadrata è invertibile esattamente quando lo è la trasformazione x ↦ ax. Partenza e arrivo hanno la stessa dimensione, quindi basta controllare una qualsiasi di queste condizioni, tutte equivalenti:'],
 ['ul', ['ax = 0 ha solo la soluzione nulla;', 'a ha n pivot, cioè rango n;', 'le colonne di a sono una base di R<sup>n</sup>;', 'ax = b ha una e una sola soluzione per ogni b.']],
 ['p', 'Per dimostrare che una matrice <b>non</b> è invertibile basta un vettore non nullo che finisce in 0. Con a = [[3 −1; −6 2]] prendi (1, 3): la prima riga dà 3 − 3 = 0, la seconda −6 + 6 = 0. Se l’inversa esistesse, applicandola a 0 dovresti riottenere (1, 3), e invece ottieni 0.'],
 ['h', 'L’inversa di una trasformazione'],
 ['f', 'm<sub>E,F</sub>(A<sup>−1</sup>) = m<sub>F,E</sub>(A)<sup>−1</sup>', [['A : V → W', 'isomorfismo, dim V = dim W = n'], ['E, F', 'basi di V e di W'], ['ordine', 'da F, E a <b>E, F</b>: si torna indietro']]],
 ['p', 'La prova è una riga: la matrice di A<sup>−1</sup> ∘ A è il prodotto m<sub>E,F</sub>(A<sup>−1</sup>) · m<sub>F,E</sub>(A). Ma A<sup>−1</sup> ∘ A è l’identità di V e nella base E, usata in partenza e in arrivo, ha matrice I.'],
 ['es', 'ricostruire un polinomio (costruito)', 'A(p) = (p(0), p(1)) va dai polinomi di grado al massimo 1 a R². Con E = (1, x) e base canonica in R², trova le due matrici e il polinomio con p(0) = 3, p(1) = 8.', [
  ['A(1) = (1, 1), A(x) = (0, 1)', 'immagini della base E'],
  ['a = [[1 0; 1 1]]', 'in colonna'],
  ['a<sup>−1</sup> = [[1 0; −1 1]]', 'per tornare: il primo resta, al secondo si toglie il primo'],
  ['[[1 0; 1 1]][[1 0; −1 1]] = [[1 0; 0 1]]', 'controllo'],
  ['[[1 0; −1 1]][[3; 8]] = [[3; 5]]', 'coordinate di p nella base E']],
  'p(x) = 3 + 5x. Verifica: p(0) = 3, p(1) = 8.'],
 ['h', 'Regole di calcolo'],
 ['f', '(ab)<sup>−1</sup> = b<sup>−1</sup>a<sup>−1</sup>', [['ipotesi', 'a e b n × n, entrambe invertibili'], ['ordine', 'si inverte: prima si disfa l’ultima azione']]],
 ['idea', 'Metti prima i calzini e poi le scarpe. Per tornare indietro togli prima le scarpe. L’ordine si rovescia per lo stesso motivo.'],
 ['p', 'Se a è invertibile puoi risolvere ax = b moltiplicando a sinistra: x = a<sup>−1</sup>b. Scrivilo sempre così, con l’inversa dalla parte giusta. Per lo stesso motivo da ab = ac puoi concludere b = c, moltiplicando a sinistra per a<sup>−1</sup>.'],
 ['p', 'Per un solo sistema Gauss è più veloce. L’inversa conviene quando hai molti termini noti con la stessa a.'],
 ['h', 'Un lato solo non basta sempre'],
 ['p', 'Per matrici quadrate, se ba = I allora anche ab = I. Infatti da ax = 0 segue x = bax = 0, quindi a è iniettiva e, a parità di dimensione, invertibile. Moltiplicando ba = I a destra per a<sup>−1</sup> trovi b = a<sup>−1</sup>.'],
 ['p', 'Con matrici rettangolari è falso. Se a = [[1 0; 0 1; 0 0]] e b = [[1 0 0; 0 1 0]], allora ba è l’identità 2 × 2, ma ab = [[1 0 0; 0 1 0; 0 0 0]] non è l’identità 3 × 3. Nelle note trovi lo stesso fenomeno con derivata e integrale sui polinomi: derivare dopo aver integrato riporta al punto di partenza, integrare dopo aver derivato perde la costante.'],
 ['err', 'Scrivere (ab)<sup>−1</sup> = a<sup>−1</sup>b<sup>−1</sup>. È vero solo se le due matrici commutano. Altro errore: scrivere una frazione fra matrici, che non dice da che parte moltiplicare.'],
 ['ricorda', ['Invertibile: quadrata, con aa<sup>−1</sup> = I = a<sup>−1</sup>a.', 'L’inversa è unica.', 'Equivale a rango n, o a nucleo {0}.', '(ab)<sup>−1</sup> = b<sup>−1</sup>a<sup>−1</sup>.', 'Con A<sup>−1</sup> le basi si scambiano.']],
 ['prova', [['Qual è l’inversa di [[1 3; 0 1]]?', '[[1 −3; 0 1]]: la prima aggiunge 3y a x, la seconda lo toglie.'], ['La somma di due matrici invertibili è invertibile?', 'Non sempre: I + (−I) = 0.'], ['a² = I. Che cosa sai di a?', 'È invertibile e coincide con la propria inversa.']]]
] },

'd11-5': { domanda: 'Come calcoli l’inversa senza indovinarla?', pezzi: [
 ['p', 'Cercare a<sup>−1</sup> vuol dire risolvere n sistemi insieme: ax = e₁, ax = e₂, e così via. La matrice è sempre la stessa, cambia solo il termine noto. Allora li scrivi tutti accanto e riduci una volta sola.'],
 ['f', '(a | I) → (I | a<sup>−1</sup>)', [['a', 'matrice n × n'], ['→', 'mosse di Gauss sulle <b>righe intere</b>, di lunghezza 2n'], ['ipotesi', 'funziona se e solo se a ha n pivot']]],
 ['fig', figGauss(), 'Quando la prima metà è diventata I, la seconda contiene l’inversa.'],
 ['h', 'Il procedimento'],
 ['ul', ['Scrivi a e, accanto, l’identità.', 'Scendi: crea gli zeri sotto i pivot.', 'Se manca un pivot fermati: a non è invertibile.', 'Rendi ogni pivot uguale a 1.', 'Risali: crea gli zeri sopra i pivot.', 'Controlla con il prodotto aa<sup>−1</sup> = I.']],
 ['es', 'una matrice 3 × 3 (costruito)', 'Inverti a = [[1 1 0; 0 1 1; 1 1 1]].', [
  ['[[1 1 0|1 0 0; 0 1 1|0 1 0; 1 1 1|0 0 1]]', 'affianco l’identità'],
  ['[[1 1 0|1 0 0; 0 1 1|0 1 0; 0 0 1|−1 0 1]]', 'R₃ ← R₃ − R₁: tre pivot, si può continuare'],
  ['[[1 1 0|1 0 0; 0 1 0|1 1 −1; 0 0 1|−1 0 1]]', 'R₂ ← R₂ − R₃'],
  ['[[1 0 0|0 −1 1; 0 1 0|1 1 −1; 0 0 1|−1 0 1]]', 'R₁ ← R₁ − R₂'],
  ['0 + 1 = 1, −1 + 1 = 0, 1 − 1 = 0', 'controllo: prima riga di a per l’inversa']],
  'a<sup>−1</sup> = [[0 −1 1; 1 1 −1; −1 0 1]].'],
 ['p', 'Il controllo costa poco e trova quasi tutti gli errori. Completo vuol dire tutte e nove le caselle; se hai poco tempo fai almeno una riga e una colonna.'],
 ['h', 'Perché è giusto: le mosse sono matrici'],
 ['p', 'Ogni mossa sulle righe si ottiene moltiplicando a sinistra per una matrice, che è l’identità su cui hai fatto la stessa mossa.'],
 ['tab', ['Mossa', 'Matrice a sinistra'], [['Lᵢ ← Lᵢ + λL<sub>j</sub>, con i ≠ j', 'T<sub>ij</sub>(λ) = I + λE<sub>ij</sub>'], ['scambio Lᵢ e L<sub>j</sub>', 'S<sub>ij</sub>: I con due righe scambiate'], ['Lᵢ moltiplicata per 1 + λ', 'T<sub>ii</sub>(λ), con λ ≠ −1']]],
 ['p', 'E<sub>ij</sub> ha un 1 nella casella ij e 0 altrove. Per esempio T₂₁(2) = [[1 0; 2 1]], e [[1 0; 2 1]][[1 3; 4 5]] = [[1 3; 6 11]]: alla seconda riga si è aggiunto il doppio della prima. La condizione λ ≠ −1 evita di moltiplicare una riga per 0, che non è una mossa ammessa.'],
 ['passi', 'La dimostrazione', [['b<sub>k</sub> · · · b₂b₁a = I', 'k mosse trasformano a in I'], ['c := b<sub>k</sub> · · · b₂b₁', 'le raccolgo in una matrice: ca = I'], ['c · I = c', 'le stesse mosse, fatte su I, lasciano scritto c'], ['ca = I ⟹ ac = I', 'a è quadrata: l’inversa a sinistra è l’inversa']]],
 ['idea', 'Il blocco I accanto ad a è un registratore: parte vuoto e, mossa dopo mossa, annota tutto quello che hai fatto. Alla fine contiene l’azione che annulla a.'],
 ['es', 'leggere le mosse come prodotto (costruito)', 'Inverti a = [[0 1; 1 2]] e scrivi l’inversa come prodotto di matrici elementari.', [
  ['S₁₂a = [[1 2; 0 1]]', 'scambio le righe: serviva un pivot'],
  ['T₁₂(−2)S₁₂a = I', 'R₁ ← R₁ − 2R₂'],
  ['[[1 −2; 0 1]][[0 1; 1 0]] = [[−2 1; 1 0]]', 'moltiplico: la prima mossa sta più vicino ad a']],
  'a<sup>−1</sup> = T₁₂(−2)S₁₂ = [[−2 1; 1 0]].'],
 ['h', 'Se a non è invertibile'],
 ['p', 'Con a = [[1 1; 3 3]] la prima mossa dà [[1 1|1 0; 0 0|−3 1]]. La prima metà ha una riga nulla: il secondo pivot non c’è e l’identità non può comparire. Non è un errore di conto, è la risposta. La riga nulla dice anche che 3 volte la prima riga meno la seconda fa zero.'],
 ['int', 'Per le 2 × 2 esiste una scorciatoia. Se a = [[p q; r z]] e pz − qr ≠ 0, l’inversa è [[z −q; −r p]] divisa per pz − qr. Si controlla moltiplicando. Il numero pz − qr è il determinante, che nelle note arriva la settimana dopo.'],
 ['err', 'Mescolare mosse sulle righe e mosse sulle colonne. Con le righe moltiplichi a sinistra, con le colonne a destra: insieme, il blocco finale non è più l’inversa. Usa solo righe. Altro errore frequente: aggiornare la prima metà e dimenticare la seconda.'],
 ['ricorda', ['(a | I) → (I | a<sup>−1</sup>), solo mosse sulle righe.', 'Meno di n pivot: non invertibile.', 'Una mossa sulle righe è un prodotto a sinistra.', 'La seconda metà registra il prodotto delle mosse.', 'Chiudi sempre controllando aa<sup>−1</sup> = I.']],
 ['prova', [['Qual è l’inversa di T₂₁(5)?', 'T₂₁(−5): tolgo quello che avevo aggiunto.'], ['Qual è l’inversa di uno scambio S₁₃?', 'S₁₃ stessa: scambiando due volte torni all’inizio.'], ['Conviene calcolare a<sup>−1</sup> per risolvere un solo sistema ax = b?', 'Di solito no: ridurre (a | b) richiede meno conti e dà subito x.']]]
] },

'd11-6': { domanda: 'Se cambio base, come ricalcolo coordinate e matrice senza ripartire da zero?', pezzi: [
 ['p', 'Con una sola matrice di traduzione. Le sue colonne sono i vettori della base nuova, scritti nella base vecchia. Tutto il resto segue da lì.'],
 ['f', 'f<sub>j</sub> = Σᵢ b<sub>ij</sub>eᵢ<br>[v]<sub>E</sub> = b · [v]<sub>F</sub>, [v]<sub>F</sub> = b<sup>−1</sup> · [v]<sub>E</sub>', [['E', 'base <b>vecchia</b> di V'], ['F', 'base <b>nuova</b> di V'], ['b', 'colonna j = coordinate in E di f<sub>j</sub>'], ['b<sup>−1</sup>', 'esiste sempre: le colonne di b sono indipendenti']]],
 ['slide', 'Nelle note b si chiama «matrice di cambiamento di base dalla base E alla base F», perché manda e<sub>j</sub> in f<sub>j</sub>. Però sulle <b>coordinate</b> lavora al contrario: riceve quelle in F e restituisce quelle in E. Il nome trae in inganno; affidati a che cosa c’è nelle colonne.'],
 ['p', 'La ragione è semplice. Se [v]<sub>F</sub> = (2, 1), allora v = 2f₁ + f₂. Le colonne di b sono f₁ e f₂ scritti in E, quindi b · (2, 1) è proprio v scritto in E. In simboli b = m<sub>E,F</sub>(Id): è l’identità, letta con due basi diverse.'],
 ['fig', figCambio(), 'v non si è mosso. Cambia la griglia con cui lo misuri.'],
 ['es', 'coordinate nella base nuova (costruito)', 'E canonica di R², F = ((1, 1), (2, 3)). Trova le coordinate in F di v = (4, 5).', [
  ['b = [[1 2; 1 3]]', 'i vettori di F in colonna'],
  ['b<sup>−1</sup> = [[3 −2; −1 1]]', 'inversa, con Gauss'],
  ['[[3 −2; −1 1]][[4; 5]] = [[2; 1]]', '[v]<sub>F</sub> = b<sup>−1</sup>[v]<sub>E</sub>'],
  ['2(1, 1) + 1(2, 3) = (4, 5)', 'controllo']],
  '[v]<sub>F</sub> = (2, 1).'],
 ['h', 'La matrice di un operatore'],
 ['f', 'm<sub>F,F</sub>(A) = b<sup>−1</sup> · m<sub>E,E</sub>(A) · b', [['A : V → V', 'operatore: stessa base in partenza e in arrivo'], ['b', '1°: traduce da F a E'], ['m<sub>E,E</sub>(A)', '2°: applica A nella base conosciuta'], ['b<sup>−1</sup>', '3°: ritraduce da E a F']]],
 ['fig', figSchema(), 'Il percorso diretto, tratteggiato, equivale ai tre passi numerati.'],
 ['p', 'La formula si legge a partire dal fattore più vicino al vettore, come ogni prodotto. Non impararla a memoria: ricostruiscila chiedendoti in quale base sono le coordinate a ogni passo. Con m<sub>F,E</sub> e simili le basi vicine combaciano: m<sub>F,E</sub>(Id) · m<sub>E,E</sub>(A) · m<sub>E,F</sub>(Id).'],
 ['es', 'un operatore che si semplifica (costruito)', 'A ha matrice a = [[8 −6; 9 −7]] nella base canonica. Trova la matrice nella base F = ((1, 1), (2, 3)).', [
  ['ab = [[8 −6; 9 −7]][[1 2; 1 3]] = [[2 −2; 2 −3]]', 'le colonne sono A(f₁) e A(f₂), in E'],
  ['b<sup>−1</sup>(ab) = [[3 −2; −1 1]][[2 −2; 2 −3]]', 'le traduco in F'],
  ['= [[2 0; 0 −1]]', 'matrice diagonale'],
  ['A(1, 1) = (2, 2), A(2, 3) = (−2, −3)', 'controllo: 2f₁ e −f₂']],
  'm<sub>F,F</sub>(A) = [[2 0; 0 −1]]. Nella base giusta A raddoppia lungo f₁ e ribalta lungo f₂; dalla matrice di partenza non si vedeva.'],
 ['idea', 'Stesso operatore, due matrici: una confusa e una trasparente. Cercare la base che rende trasparente la matrice è la diagonalizzazione, argomento del secondo semestre.'],
 ['h', 'Che cosa non cambia'],
 ['p', 'Due matrici legate da a′ = b<sup>−1</sup>ab descrivono lo stesso operatore. Quindi hanno in comune tutto ciò che dipende dall’operatore e non dalla base: il rango, la dimensione del nucleo, l’invertibilità. Se due matrici hanno ranghi diversi, nessuna b può collegarle.'],
 ['h', 'Se le basi si scelgono separate'],
 ['p', 'Per A : V → W puoi scegliere E e F in modo indipendente, e allora si può sempre arrivare a una forma semplicissima. Prendi in E prima vettori le cui immagini formano una base di Im(A), poi una base del nucleo. In F metti prima quelle immagini, poi completa. La matrice ha r volte 1 all’inizio della diagonale e 0 altrove, dove r è il rango. Per esempio, con t = 4, s = 3 e r = 2:'],
 ['f', 'm<sub>F,E</sub>(A) = [[1 0 0 0; 0 1 0 0; 0 0 0 0]]', [['prime r colonne', 'i vettori scelti vanno nei primi r vettori di F'], ['ultime t − r colonne', 'il nucleo va in 0']]],
 ['slide', 'Nelle note (p. 69, Osservazione 8.1) si legge «con s − r colonne di soli zeri». Le colonne sono t e quelle nulle sono t − r, una per ogni vettore della base del nucleo; s − r è il numero di <b>righe</b> nulle. È una svista di stampa.'],
 ['p', 'Con un operatore e una sola base in partenza e in arrivo questo non si può più fare liberamente: per questo il problema della diagonalizzazione è interessante.'],
 ['err', 'Scambiare b e b<sup>−1</sup>. Controllo rapido: la formula deve mandare (1, 0), coordinate in F di f₁, nelle componenti canoniche di f₁. Se usi la matrice con f₁ in colonna, torna. L’altro errore è scrivere i vettori di F nelle righe.'],
 ['ricorda', ['b ha nelle colonne i vettori nuovi scritti nella base vecchia.', 'b traduce coordinate da nuova a vecchia; b<sup>−1</sup> il contrario.', 'm<sub>F,F</sub>(A) = b<sup>−1</sup> m<sub>E,E</sub>(A) b.', 'Il rango non dipende dalla base.', 'Controllo: A(f<sub>j</sub>) deve avere come coordinate in F la colonna j.']],
 ['prova', [['Qual è la matrice dell’identità dopo un cambiamento di base, b<sup>−1</sup>Ib?', 'Ancora I: l’identità ha la stessa matrice in ogni base.'], ['[[1 0; 0 0]] e [[1 0; 0 1]] possono rappresentare lo stesso operatore?', 'No: hanno rango 1 e 2.'], ['F ha gli stessi vettori di E, ma il primo è raddoppiato. Come cambia la prima coordinata?', 'Si dimezza: con un’unità di misura doppia servono metà passi.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
