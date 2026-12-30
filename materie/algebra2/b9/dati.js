/* Algebra lineare, 2° semestre · Blocco 9 – Determinanti e campi (settimana 12).
 * Fonti: note di D'Adderio 2025/26 p. 72–79 (Part 12) e scheda "Esercizi" della settimana 12. La scheda non ha soluzioni: le
 * risposte sono calcolate qui e ricontrollate in tests/dati_algebra2_b9_test.js. Le domande brevi (Q) e le aperte (D) sono scritte
 * per questo sito a partire dalle note, non vengono da prove del prof. */
SITO.blocco({
 materia: 'algebra2',
 id: 'b9',
 n: 9,
 titolo: 'Blocco 9 – Determinanti e campi',
 atlante: ['AtlasAlgB9'],
 nota: 'Pagine = note di D\'Adderio 2025/26 (p. 72–79). La scheda della settimana 12 non ha soluzioni: le risposte sono calcolate per questo sito e ricontrollate dai test, non sono del prof. Le domande brevi e quelle aperte sono scritte per questo sito a partire dalle note. Matrici per righe: [[1, 2], [3, 4]] ha prima riga 1, 2.',
 dispense: [
  { id: 'd12', nome: 'Settimana 12 – Determinanti e campi', nota: 'D\'Adderio p. 72–79', unita: [
   { id: 'd12-1', nome: '1 · Area orientata nel piano', rif: 'D\'Adderio p. 72–73' },
   { id: 'd12-2', nome: '2 · Il determinante: tre regole e le loro conseguenze', rif: 'D\'Adderio p. 73–74' },
   { id: 'd12-3', nome: '3 · Calcolare il determinante con Gauss', rif: 'D\'Adderio p. 74–75' },
   { id: 'd12-4', nome: '4 · Cofattori e formula di Laplace', rif: 'D\'Adderio p. 75–76' },
   { id: 'd12-5', nome: '5 · Binet, matrici invertibili, determinante di un operatore', rif: 'D\'Adderio p. 76–77' },
   { id: 'd12-6', nome: '6 · Fattore di volume e orientazione', rif: 'D\'Adderio p. 77' },
   { id: 'd12-7', nome: '7 · Campi e spazi vettoriali su un campo', rif: 'D\'Adderio p. 78–79' }
  ] }
 ],
 voci: [
  { id: 'b9-RA1', label: 'Recupero attivo – domanda 1', pg: 'p. 72–73', typ: 'ra', u: 'd12-1' },
  { id: 'b9-RA2', label: 'Recupero attivo – domanda 2', pg: 'p. 73–74', typ: 'ra', u: 'd12-2' },
  { id: 'b9-RA3', label: 'Recupero attivo – domanda 3', pg: 'p. 74–75', typ: 'ra', u: 'd12-3' },
  { id: 'b9-RA4', label: 'Recupero attivo – domanda 4', pg: 'p. 75–76', typ: 'ra', u: 'd12-4' },
  { id: 'b9-RA5', label: 'Recupero attivo – domanda 5', pg: 'p. 76–77', typ: 'ra', u: 'd12-5' },
  { id: 'b9-RA6', label: 'Recupero attivo – domanda 6', pg: 'p. 77', typ: 'ra', u: 'd12-6' },
  { id: 'b9-RA7', label: 'Recupero attivo – domanda 7', pg: 'p. 78–79', typ: 'ra', u: 'd12-7' },
  { id: 'b9-Q1', label: 'Domanda breve 1', pg: 'p. 72–73', typ: 'q', u: 'd12-1' },
  { id: 'b9-Q2', label: 'Domanda breve 2', pg: 'p. 73–74', typ: 'q', u: 'd12-2' },
  { id: 'b9-Q3', label: 'Domanda breve 3', pg: 'p. 73–74', typ: 'q', u: 'd12-2' },
  { id: 'b9-Q4', label: 'Domanda breve 4', pg: 'p. 74–75', typ: 'q', u: 'd12-3' },
  { id: 'b9-Q5', label: 'Domanda breve 5', pg: 'p. 75–76', typ: 'q', u: 'd12-4' },
  { id: 'b9-Q6', label: 'Domanda breve 6', pg: 'p. 76–77', typ: 'q', u: 'd12-5' },
  { id: 'b9-Q7', label: 'Domanda breve 7', pg: 'p. 76–77', typ: 'q', u: 'd12-5' },
  { id: 'b9-Q8', label: 'Domanda breve 8', pg: 'p. 77', typ: 'q', u: 'd12-6' },
  { id: 'b9-Q9', label: 'Domanda breve 9', pg: 'p. 78–79', typ: 'q', u: 'd12-7' },
  { id: 'b9-Q10', label: 'Domanda breve 10', pg: 'p. 78–79', typ: 'q', u: 'd12-7' },
  { id: 'b9-S12.1a', label: 'Scheda 12, es. 1 – prima matrice', pg: 'scheda 12', typ: 'p', u: 'd12-4' },
  { id: 'b9-S12.1b', label: 'Scheda 12, es. 1 – seconda matrice', pg: 'scheda 12', typ: 'p', u: 'd12-3' },
  { id: 'b9-S12.1c', label: 'Scheda 12, es. 1 – terza matrice', pg: 'scheda 12', typ: 'p', u: 'd12-3' },
  { id: 'b9-S12.1d', label: 'Scheda 12, es. 1 – quarta matrice', pg: 'scheda 12', typ: 'p', u: 'd12-4' },
  { id: 'b9-S12.1e', label: 'Scheda 12, es. 1 – quinta matrice', pg: 'scheda 12', typ: 'p', u: 'd12-3' },
  { id: 'b9-S12.2', label: 'Scheda 12, es. 2', pg: 'scheda 12', typ: 'p', u: 'd12-4' },
  { id: 'b9-S12.3a', label: 'Scheda 12, es. 3 – punti 1 e 2', pg: 'scheda 12', typ: 'p', u: 'd12-2' },
  { id: 'b9-S12.3b', label: 'Scheda 12, es. 3 – punto 4', pg: 'scheda 12', typ: 'p', u: 'd12-5' },
  { id: 'b9-D1', label: 'Dimostrazione 1', pg: 'p. 72–73', typ: 'd', u: 'd12-1' },
  { id: 'b9-D2', label: 'Dimostrazione 2', pg: 'p. 76', typ: 'd', u: 'd12-5' },
  { id: 'b9-D3', label: 'Domanda aperta 3', pg: 'scheda 12', typ: 'd', u: 'd12-2' }
 ],
 quesiti: {
  'b9-Q1': { t: 'Un triangolo del piano ha vertici A = (0, 1), B = (4, 3) e C = (1, 6). Quanto vale la sua area?', o: ['a) 18', 'b) 11', 'c) 9', 'd) 4,5'], a: 2, f: 'B − A = (4, 2), C − A = (1, 5). Determinante: 4·5 − 1·2 = 18. Il triangolo è metà del parallelogramma: 9.' },
  'b9-Q2': { t: 'Siano u, v, w ∈ R³ con det(u, v, w) = 6. Quanto vale det(w, 2v + u, u)?', o: ['a) −12', 'b) 12', 'c) −6', 'd) 18'], a: 0, f: 'Per linearità nella seconda colonna: 2·det(w, v, u) + det(w, u, u). Il secondo termine è 0; det(w, v, u) = −6, perché da (u, v, w) si passa a (w, v, u) con uno scambio. Risultato −12.' },
  'b9-Q3': { t: 'Sia a una matrice 4 × 4 con det(a) = 3. Quanto vale det(−2a)?', o: ['a) −6', 'b) −48', 'c) 24', 'd) 48'], a: 3, f: 'det(λa) = λ⁴·det(a) per una matrice 4 × 4: (−2)⁴ = 16 e 16·3 = 48.' },
  'b9-Q4': { t: 'Partendo da a (3 × 3) scambi R₁ con R₃, poi sostituisci R₂ con R₂ − 4R₁, infine dividi R₃ per 5. Ottieni una matrice triangolare con diagonale 1, 2, −3. Quanto vale det(a)?', o: ['a) −30', 'b) 30', 'c) 6/5', 'd) −6/5'], a: 1, f: 'La matrice finale ha determinante 1·2·(−3) = −6. Rispetto ad a: lo scambio cambia segno, la somma non fa nulla, la divisione di una riga per 5 divide per 5. Quindi −6 = −det(a)/5 e det(a) = 30.' },
  'b9-Q5': { t: 'Quanto vale il determinante della matrice [[1, 0, 2, 0], [3, 0, 1, 5], [2, 4, 7, 1], [0, 0, 3, 1]]?', o: ['a) 80', 'b) −80', 'c) 20', 'd) 0'], a: 0, f: 'Nella seconda colonna c\'è solo il 4 (riga 3): segno (−1)³⁺² = −1. Resta il minore [[1, 2, 0], [3, 1, 5], [0, 3, 1]] = 1·(1 − 15) − 2·(3 − 0) = −20. Risultato: 4·(−1)·(−20) = 80.' },
  'b9-Q6': { t: 'Siano a e b matrici reali 3 × 3 con det(a) = 2 e det(b) = −3. Quanto vale det(a²·b⁻¹)?', o: ['a) −12', 'b) 4/3', 'c) 1', 'd) −4/3'], a: 3, f: 'Per Binet det(a²) = 2² = 4 e det(b⁻¹) = 1/(−3). Il prodotto è −4/3.' },
  'b9-Q7': { t: 'Per quali valori reali di k la matrice [[k, 1, 1], [1, k, 1], [1, 1, k]] non è invertibile?', o: ['a) solo k = 1', 'b) k = 1 e k = −2', 'c) k = −1 e k = 2', 'd) k = 0 e k = 1'], a: 1, f: 'det = k³ − 3k + 2 = (k − 1)²(k + 2). Si annulla per k = 1 (tre righe uguali) e per k = −2 (la somma delle righe è nulla).' },
  'b9-Q8': { t: 'La trasformazione lineare di R² associata a [[2, 1], [5, −1]] porta un cerchio di area 3 in una figura F. Quale affermazione è corretta?', o: ['a) F ha area 21 e l\'orientazione si inverte', 'b) F ha area 21 e l\'orientazione si conserva', 'c) F ha area 9 e l\'orientazione si conserva', 'd) F ha area 147 e l\'orientazione si inverte'], a: 0, f: 'det = 2·(−1) − 1·5 = −7. L\'area si moltiplica per |−7| = 7: 3·7 = 21. Il segno negativo inverte l\'orientazione.' },
  'b9-Q9': { t: 'Quale di questi insiemi, con le operazioni usuali, è un campo?', o: ['a) i numeri interi Z', 'b) le matrici reali 2 × 2', 'c) i numeri razionali Q', 'd) i polinomi R[x]'], a: 2, f: 'In Q ogni numero non nullo ha l\'inverso. In Z il 2 non ha inverso intero; fra le matrici ce ne sono di non nulle e non invertibili (e il prodotto non commuta); in R[x] il polinomio x non ha un inverso polinomiale.' },
  'b9-Q10': { t: 'Quanto vale la dimensione di C³ visto come spazio vettoriale su R?', o: ['a) 3', 'b) 6', 'c) 9', 'd) infinita'], a: 1, f: 'Ogni componente complessa richiede due numeri reali (parte reale e parte immaginaria): 3·2 = 6. Una base è data da e₁, ie₁, e₂, ie₂, e₃, ie₃. Su C la dimensione è 3.' },
  'b9-S12.1a': { t: 'Calcolare il determinante di [[−1, 5, 3], [4, 0, 0], [2, 7, 8]].', o: ['a) 76', 'b) −76', 'c) −244', 'd) −19'], a: 1, f: 'Sviluppo sulla seconda riga: resta solo il 4, con segno (−1)²⁺¹ = −1. Minore: 5·8 − 3·7 = 19. Risultato: −4·19 = −76.' },
  'b9-S12.1b': { t: 'Calcolare il determinante di [[2, 4, 3], [−2, 3, 0], [0, 2, 1]].', o: ['a) 26', 'b) −2', 'c) 14', 'd) 2'], a: 3, f: 'R₂ ← R₂ + R₁ dà (0, 7, 3). Sviluppo sulla prima colonna: 2·(7·1 − 3·2) = 2·1 = 2.' },
  'b9-S12.1c': { t: 'Calcolare il determinante di [[1, 2, 3, 4], [2, 1, 2, 1], [0, 0, 1, 1], [3, 4, 1, 2]].', o: ['a) 0', 'b) −6', 'c) 12', 'd) 6'], a: 0, f: 'R₂ ← R₂ − 2R₁ = (0, −3, −4, −7); R₄ ← R₄ − 3R₁ = (0, −2, −8, −10). Le colonne sono dipendenti: C₁ − C₂ − C₃ + C₄ = 0 (per esempio, prima riga: 1 − 2 − 3 + 4 = 0). Quindi il determinante è 0.' },
  'b9-S12.1d': { t: 'Calcolare il determinante di [[a, b, 0, 0], [c, d, 0, 0], [0, 0, e, f], [0, 0, g, h]].', o: ['a) (ad − bc) + (eh − fg)', 'b) adeh − bcfg', 'c) (ad − bc)(eh − fg)', 'd) (ad + bc)(eh + fg)'], a: 2, f: 'Laplace sulla prima riga: a·d·(eh − fg) − b·c·(eh − fg) = (ad − bc)(eh − fg). Una matrice a blocchi diagonali ha per determinante il prodotto dei determinanti dei blocchi.' },
  'b9-S12.1e': { t: 'Calcolare il determinante di [[1, 2, 1, 2, 1], [0, 0, 1, 1, 1], [1, 1, 0, 0, 0], [0, 0, 1, 1, 2], [1, 2, 2, 1, 1]].', o: ['a) −2', 'b) 2', 'c) 0', 'd) 4'], a: 1, f: 'R₃ ← R₃ − R₁ = (0, −1, −1, −2, −1); R₅ ← R₅ − R₁ = (0, 0, 1, −1, 0). Scambio R₂ con R₃ (segno −). Restano sotto le righe (1, 1, 1), (1, 1, 2), (1, −1, 0) nelle ultime tre colonne: determinante 1·(0 + 2) − 1·(0 − 2) + 1·(−1 − 1) = 2. Totale: −(1·(−1)·2) = 2.' },
  'b9-S12.2': { t: 'La matrice n × n ha 1 sulla diagonale e nelle due diagonali vicine, 0 altrove. Sia Dₙ il suo determinante. Quale affermazione è corretta?', o: ['a) Dₙ = Dₙ₋₁ + Dₙ₋₂ per ogni n ≥ 3', 'b) Dₙ = 0 per ogni n ≥ 2', 'c) Dₙ = (−1)ⁿ⁺¹ per ogni n ≥ 1', 'd) Dₙ = Dₙ₋₁ − Dₙ₋₂ per ogni n ≥ 3'], a: 3, f: 'Sviluppo sulla prima riga: il primo 1 dà Dₙ₋₁; il secondo ha segno − e un minore con prima colonna (1, 0, …, 0), che vale Dₙ₋₂. Con D₁ = 1 e D₂ = 0 si ottiene 1, 0, −1, −1, 0, 1 e poi si ripete ogni 6. In particolare Dₙ = 0 quando n = 2, 5, 8, 11, …' },
  'b9-S12.3a': { t: 'Per n ≥ 2, esistono matrici reali n × n, distinte e non nulle, con det(a + b) = det(a) + det(b)? E con det(a + b) ≠ det(a) + det(b)?', o: ['a) esistono solo le prime', 'b) esistono solo le seconde', 'c) esistono entrambe', 'd) dipende dalla parità di n'], a: 2, f: 'Uguaglianza: prendi a ed b = 2a con a non nulla di rango 1 (possibile perché n ≥ 2): i tre determinanti sono 0. Disuguaglianza: a = I e b = 2I danno det(3I) = 3ⁿ contro 1 + 2ⁿ, diversi per n ≥ 2.' },
  'b9-S12.3b': { t: 'Per n ≥ 2, esistono matrici reali n × n a, b, c, distinte e non nulle, tali che det(c(a + b)) = det(ca) + det(cb) ma det(a + b) ≠ det(a) + det(b)?', o: ['a) sì, purché c non sia invertibile', 'b) sì, purché c sia invertibile', 'c) sì, con c qualsiasi', 'd) no, mai'], a: 0, f: 'Per Binet la prima uguaglianza è det(c)·det(a + b) = det(c)·(det(a) + det(b)). Se det(c) ≠ 0 si semplifica e contraddice la seconda condizione. Se det(c) = 0 vale sempre: basta c di rango 1, a = I, b = 2I.' }
 },
 testi: {
  'b9-RA1': { t: 'Quali quattro proprietà definiscono l\'area orientata di due vettori del piano? Ricava da esse la formula in coordinate e spiega che cosa indica il segno.' },
  'b9-RA2': { t: 'Definisci il determinante di una matrice n × n con le tre regole. Che effetto hanno sul determinante: scambiare due colonne, moltiplicare una colonna per λ, sommare a una colonna un multiplo di un\'altra?' },
  'b9-RA3': { t: 'Descrivi il calcolo del determinante con l\'algoritmo di Gauss. Quale mossa si evita, e perché?' },
  'b9-RA4': { t: 'Definisci il cofattore e scrivi la formula di Laplace lungo una riga. Quando conviene usarla al posto di Gauss?' },
  'b9-RA5': { t: 'Enuncia la formula di Binet. Quali conseguenze ha per l\'inversa, per l\'invertibilità e per il determinante di un operatore al variare della base?' },
  'b9-RA6': { t: 'Che significato geometrico hanno il valore assoluto e il segno del determinante di una trasformazione di Rⁿ?' },
  'b9-RA7': { t: 'Che cos\'è un campo? Fai tre esempi e un controesempio, e spiega perché la dimensione di uno spazio dipende dal campo.' },
  'b9-D1': { t: 'Dimostra che una funzione f(x, y) lineare in x e in y, con f(x, x) = 0 per ogni x, soddisfa f(x, y) = −f(y, x).' },
  'b9-D2': { t: 'Dimostra, usando la formula di Binet e le proprietà delle colonne, che una matrice quadrata è invertibile se e solo se il suo determinante è diverso da 0.' },
  'b9-D3': { t: 'Per ogni n ≥ 2, trova due matrici reali n × n distinte e non nulle tali che det(a − b) = det(a) − det(b) (scheda 12, es. 3, punto 3).' }
 }
});
