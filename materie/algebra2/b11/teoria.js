/* Teoria del Blocco 11 di algebra · seconda metà della settimana 14 e settimana 15 (prodotti scalari, proiezioni, minimi quadrati). Fonte: note di D'Adderio 2025/26 p. 90-100.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figUnita() {
 var giro = function (f) { var a = [], i; for (i = 0; i < 60; i++) a.push(f(i * Math.PI / 30)); return a; };
 var d = function (alt, f, t, c) { return U.piano(190, 200, 95, 88, 52, alt, function (p) { return U.area(giro(f).map(function (v) { return p(v[0], v[1]); }), c, 0.16) + U.fr(p(0, 0), p(1, 0), C.p) + U.fr(p(0, 0), p(f(9)[0] * 0, 1), C.d) + s(95, 194, t, { a: 'middle', c: c, b: 1 }); }, 26); };
 return [d('Vettori di lunghezza uno per il prodotto standard: un cerchio.', function (a) { return [Math.cos(a), Math.sin(a)]; }, 'standard: cerchio', C.ok), d('Vettori di lunghezza uno per un altro prodotto scalare: un’ellisse inclinata.', function (a) { var k = Math.sin(a) / Math.sqrt(3); return [Math.cos(a) + k, k]; }, 'altro: ellisse', C.s)];
}
function figProi() {
 return U.piano(330, 216, 100, 176, 44, 'Un vettore x, la sua proiezione p sulla retta di y e il pezzo perpendicolare.', function (p) { return U.li(p(-1, -0.5), p(4.7, 2.35), C.mu, 1, 1) + U.fr(p(0, 0), p(4, 2), C.mu) + U.fr(p(0, 0), p(1, 3), C.p) + U.fr(p(0, 0), p(2, 1), C.ok) + U.fr(p(2, 1), p(1, 3), C.d) + U.tx(p(1, 3), -8, 0, 'x', { a: 'end', c: C.p, b: 1 }) + U.tx(p(4, 2), 2, 20, 'y', { c: C.mu, b: 1 }) + U.tx(p(2, 1), 0, 20, 'p', { c: C.ok, b: 1 }) + U.tx(p(1.5, 2), 10, 0, 'x − p', { c: C.d, b: 1 }); }, 30);
}
function figGS() {
 var d = function (alt, f) { return U.piano(190, 196, 44, 150, 32, alt, f, 30); };
 return [d('Il secondo vettore di partenza pende verso il primo.', function (p) { return U.fr(p(0, 0), p(3, 0), C.p) + U.fr(p(0, 0), p(2, 3), C.s) + U.li(p(2, 3), p(2, 0), C.mu, 1, 1) + U.tx(p(3, 0), -8, 20, 'e₁', { c: C.p, b: 1 }) + U.tx(p(2, 3), 8, 6, 'f₂', { c: C.s, b: 1 }) + s(95, 190, 'prima: pende', { a: 'middle', b: 1 }); }), d('Tolta la proiezione resta un vettore perpendicolare.', function (p) { return U.fr(p(0, 0), p(3, 0), C.p) + U.li(p(0, 3), p(2, 3), C.mu, 1, 1) + U.fr(p(0, 0), p(0, 3), C.ok) + U.tx(p(3, 0), -8, 20, 'e₁', { c: C.p, b: 1 }) + U.tx(p(0, 3), 10, -6, 'e₂', { c: C.ok, b: 1 }) + s(95, 190, 'dopo: dritto', { a: 'middle', b: 1 }); })];
}
function figTri() {
 return T.svg(330, 190, 'Triangolo formato da x, y e x più y: il lato della somma è più corto del percorso in due tratti.', F(40, 150, 160, 40, C.p) + F(160, 40, 290, 110, C.s) + F(40, 150, 288, 112, C.ok) + s(88, 88, 'x', { a: 'end', c: C.p, b: 1 }) + s(232, 64, 'y', { c: C.s, b: 1 }) + s(170, 154, 'x + y', { a: 'middle', c: C.ok, b: 1 }) + s(165, 180, 'la via dritta è la più corta', { a: 'middle' }));
}
function figOrto() {
 return U.spazio(330, 220, 128, 140, 40, 'Un piano per l’origine e la retta perpendicolare.', [2.6, 4, 2.7], function (p) { return U.area([p(1.7, -1.3, 0), p(1.7, 2.6, 0), p(-1.5, 2.6, 0), p(-1.5, -1.3, 0)], C.p, 0.18) + U.li(p(0, 0, -1.1), p(0, 0, 2.3), C.s, 0, 2.6) + U.fr(p(0, 0, 0), p(1.2, 0, 0), C.p) + U.fr(p(0, 0, 0), p(0, 1.7, 0), C.p) + U.fr(p(0, 0, 0), p(0, 0, 1.5), C.s) + U.tx(p(0, 0, 1.5), 12, 4, 'W⊥: dimensione 1', { c: C.s, b: 1 }) + s(170, 212, 'W: dimensione 2', { a: 'middle', c: C.p, b: 1 }); });
}
function figPiano() {
 return T.svg(334, 214, 'Un punto sopra un piano: la perpendicolare è la via più corta, ogni altro punto del piano è più lontano.', U.area([[20, 178], [96, 112], [322, 112], [246, 178]], C.p, 0.18) + L(150, 34, 150, 146, C.ok, 2.4) + L(150, 34, 238, 134, C.d, 1.8, 1) + L(150, 146, 238, 134, C.mu, 1.4, 1) + P(150, 34, 4.5, C.tx) + P(150, 146, 4.5, C.ok) + P(238, 134, 4.5, C.d) + s(162, 34, 'v', { b: 1 }) + s(140, 164, 'w₀', { a: 'end', c: C.ok, b: 1 }) + s(250, 134, 'w', { c: C.d, b: 1 }) + s(60, 170, 'W', { c: C.p, b: 1 }) + s(140, 90, 'la più corta', { a: 'end', c: C.ok }) + s(208, 84, 'più lunga', { c: C.d }) + s(167, 204, 'angolo retto in w₀: vale Pitagora', { a: 'middle' }));
}
function figMin() {
 var f = function (x) { return 0.5 + 1.5 * x; };
 return T.grafico({ w: 334, h: 214, sx: 40, alt: 'Tre punti, la retta dei minimi quadrati e gli scarti verticali.', x: [-0.4, 2.7, 'x'], y: [-0.4, 5, 'y'], tx: [[0, '0'], [1, '1'], [2, '2']], ty: [[1, '1'], [4, '4']], curve: [{ f: f, c: C.p, da: -0.3, a: 2.6 }], seg: [[0, 1, 0, 0.5, C.d], [1, 1, 1, 2, C.d], [2, 4, 2, 3.5, C.d]], punti: [[0, 1, C.s], [1, 1, C.s], [2, 4, C.s]], testi: [[1.08, 1.35, 'scarto', { c: C.d, b: 1 }], [1.1, 3.5, 'retta', { a: 'end', c: C.p, b: 1 }]] });
}

SITO.teoria('algebra2', 'b11', U.V({
'd14b': { filo: 'Finora in uno spazio vettoriale potevi sommare e allungare, ma non misurare: lunghezza e angolo non c’erano. Il prodotto scalare li aggiunge. Da qui in poi puoi dire «perpendicolare», e la perpendicolarità trasforma sistemi lineari interi in singole divisioni.' },

'd14b-1': { domanda: 'Che cosa deve saper fare un’operazione per meritare il nome di prodotto scalare?', pezzi: [
 ['p', 'Il prodotto scalare di R³ lo conosci già: moltiplichi le componenti corrispondenti e sommi. Se guardi quali proprietà usi davvero nei ragionamenti su lunghezze e angoli, ne trovi quattro. Tutto ciò che le rispetta è un prodotto scalare, anche se la formula è diversa e anche se i vettori sono funzioni.'],
 ['tab', ['Proprietà', 'Formula'], [['additivo in ciascun posto', 'x · (y + y′) = x · y + x · y′'], ['gli scalari escono', '(λx) · y = λ(x · y)'], ['simmetrico', 'x · y = y · x'], ['definito positivo', 'x · x ≥ 0, e vale 0 solo se x = 0']]],
 ['p', 'Uno spazio vettoriale <b>reale</b> con un prodotto scalare si chiama <b>spazio euclideo</b>. Le prime due proprietà si chiamano insieme bilinearità.'],
 ['f', 'x · y := x₁y₁ + x₂y₂ + … + x<sub>n</sub>y<sub>n</sub>', [['nome', 'prodotto scalare <b>standard</b> di Rⁿ'], ['x · x', 'x₁² + … + x<sub>n</sub>²: somma di quadrati, quindi mai negativa']]],
 ['idea', 'La quarta proprietà è quella che fa la differenza. Dice che ogni vettore non nullo ha una lunghezza vera, positiva. Le altre tre si vedono dalla formula; la quarta va dimostrata.'],
 ['h', 'Un prodotto scalare diverso'],
 ['es', 'dimostrare la positività (note, p. 91)', 'Su R² sia x · y = x₁y₁ − x₁y₂ − x₂y₁ + 4x₂y₂. È un prodotto scalare?', [
  ['scambio x e y', 'la formula resta uguale: simmetrico'],
  ['ogni termine ha una x e una y', 'bilineare'],
  ['x · x = x₁² − 2x₁x₂ + 4x₂²', 'metto y = x'],
  ['= (x₁ − x₂)² + 3x₂²', 'completo il quadrato'],
  ['= 0 ⟹ x₂ = 0 e x₁ = x₂ = 0', 'due quadrati con somma nulla']],
  'Sì. La mossa decisiva è <b>completare il quadrato</b>.'],
 ['fig', figUnita(), 'I vettori con x · x = 1 nei due casi. Cambiando prodotto scalare cambia chi è «lungo 1».'],
 ['p', 'Per smontare una formula basta invece un solo vettore. Con x₁y₁ + 2x₁y₂ + 2x₂y₁ + x₂y₂ prendi x = (1, −1): ottieni 1 − 4 + 1 = −2, negativo. Non è un prodotto scalare, anche se bilineare e simmetrico. I vettori da provare per primi sono (1, −1), (1, 1) e quelli della base.'],
 ['h', 'Vettori che non sono frecce'],
 ['p', 'Sulle funzioni continue definite su un intervallo si usa l’integrale. Le note prendono [−π, π]:'],
 ['f', 'f · g := ∫ f(t)g(t) dt', [['estremi', 'gli stessi per tutti: fanno parte della definizione'], ['f · f', 'integrale di un quadrato: mai negativo'], ['perché vale 0 solo per f = 0', 'f è continua: se fosse non nulla in un punto, il quadrato avrebbe area positiva']]],
 ['p', 'Sulle matrici il prodotto naturale è Tr(ab<sup>T</sup>), che in pratica moltiplica gli elementi nello stesso posto e somma. Con [[1 2; 0 1]] e [[3 −1; 4 2]] fa 3 − 2 + 0 + 2 = 3. È il prodotto standard, come se le matrici fossero colonne lunghe. Lo ritrovi nei compiti.'],
 ['h', 'Il caso complesso'],
 ['p', 'Su C la formula standard non funziona: con x = (i, 0) avresti x · x = i² = −1. Si rimedia <b>coniugando</b> il secondo fattore, così ogni termine di x · x diventa |x<sub>k</sub>|².'],
 ['tab', ['', 'Reale', 'Hermitiano'], [['scalare nel 2° posto', 'esce uguale', 'esce coniugato'], ['scambio', 'x · y = y · x', 'x · y = coniugato di y · x'], ['spazio', 'euclideo', 'hermitiano']]],
 ['es', 'un prodotto hermitiano (costruito)', 'x = (1 + i, 2), y = (i, 1 − i) in C². Trova x · y.', [
  ['coniugati di y: −i e 1 + i', 'solo il secondo vettore'],
  ['(1 + i)(−i) = 1 − i', 'primo termine: −i − i² '],
  ['2(1 + i) = 2 + 2i', 'secondo termine'],
  ['1 − i + 2 + 2i = 3 + i', 'somma']],
  'x · y = 3 + i. Allora y · x = 3 − i.'],
 ['err', 'Verificare solo la simmetria e la bilinearità e dimenticare la positività. Altro errore: accettare x · x ≥ 0 senza controllare <b>quando</b> vale zero. Con x₁y₁ su R² il vettore (0, 1) avrebbe lunghezza zero: non va bene.'],
 ['ricorda', ['Bilineare, simmetrico, definito positivo.', 'Positività: completa il quadrato.', 'Per smontare basta un vettore.', 'Su C si coniuga il secondo fattore.', 'Funzioni: integrale. Matrici: Tr(ab<sup>T</sup>).']],
 ['prova', [['x · y = x₁y₁ + x₂y₂ + 1 è un prodotto scalare?', 'No: con x = 0 darebbe 1, mentre (0x) · y deve fare 0.'], ['Se · è un prodotto scalare, 3 volte · lo è ancora? E −1 volte?', '3 sì. −1 no: perde la positività.'], ['Perché 0 · y = 0 per ogni y?', '(0x) · y = 0(x · y) = 0.']]]
] },

'd14b-2': { domanda: 'Quanta parte di un vettore va nella direzione di un altro?', pezzi: [
 ['p', 'Metti il sole a picco sopra una strada. Un bastone inclinato proietta sulla strada un’ombra. L’ombra è la parte del bastone che va lungo la strada; quello che resta, dalla punta dell’ombra alla punta del bastone, è perpendicolare. Questa scomposizione è lo strumento più usato di tutta la settimana.'],
 ['f', 'x ⊥ y ⟺ x · y = 0', [['⊥', '<b>ortogonali</b>: vale in ogni spazio euclideo o hermitiano'], ['0', 'è ortogonale a tutti'], ['x ⊥ x', 'solo se x = 0']]],
 ['p', 'Nel piano, con il prodotto standard, un vettore ortogonale a (x₁, x₂) si trova subito: scambia le componenti e cambia un segno, (−x₂, x₁). È la rotazione di 90°.'],
 ['p', 'Con le funzioni la parola resta la stessa. Sull’intervallo [−π, π] l’integrale di sin t · cos t è zero, perché la funzione è dispari: seno e coseno sono ortogonali.'],
 ['h', 'La proiezione si ricava in due righe'],
 ['p', 'Cerchi un vettore p sulla retta di y, quindi p = λy, in modo che lo scarto x − p sia perpendicolare a y. C’è una sola incognita.'],
 ['passi', 'Trovare λ', [['(x − λy) · y = 0', 'lo scarto è perpendicolare'], ['x · y − λ(y · y) = 0', 'linearità'], ['λ = ' + T.fr('x · y', 'y · y'), 'si divide: y · y non è zero']]],
 ['f', 'p = ' + T.fr('x · y', 'y · y') + ' y', [['p', '<b>proiezione ortogonale</b> di x su y'], ['x · y / y · y', '<b>coefficiente di Fourier</b> di x rispetto a y'], ['ipotesi', 'y ≠ 0'], ['caso complesso', 'x va per primo']]],
 ['fig', figProi(), 'x = (1, 3) su y = (4, 2). La proiezione p sta sulla retta di y e x − p è perpendicolare.'],
 ['es', 'la figura in numeri (costruito)', 'Proietta x = (1, 3) su y = (4, 2).', [
  ['x · y = 4 + 6 = 10', 'numeratore'],
  ['y · y = 16 + 4 = 20', 'denominatore: solo y'],
  ['p = ' + T.fr('10', '20') + ' (4, 2) = (2, 1)', 'metà di y'],
  ['x − p = (−1, 2)', 'lo scarto'],
  ['−4 + 4 = 0', 'controllo: scarto per y']],
  'p = (2, 1) e x = (2, 1) + (−1, 2).'],
 ['idea', 'Proiettare significa spezzare x in due parti che non si disturbano: una lungo y e una perpendicolare. Lavori sulle due parti separatamente e poi sommi.'],
 ['es', 'nello spazio (note, p. 92)', 'Proietta (5, −1, 3) su (2, 4, 1).', [
  ['10 − 4 + 3 = 9', 'prodotto'],
  ['4 + 16 + 1 = 21', 'norma al quadrato di (2, 4, 1)'],
  ['p = ' + T.fr('9', '21') + ' (2, 4, 1)', 'si semplifica: 3/7'],
  ['x − p = ' + T.fr('1', '7') + ' (29, −19, 18)', 'lo scarto'],
  ['58 − 76 + 18 = 0', 'controllo']],
  'p = (6/7, 12/7, 3/7).'],
 ['h', 'Che cosa dice il segno'],
 ['p', 'Se x · y è positivo p va nello stesso verso di y, se è negativo nel verso opposto, se è zero p = 0. La lunghezza di y non conta: con 2y al posto di y il numeratore raddoppia, il denominatore quadruplica, e il vettore 2y riporta tutto a p. Conta solo la <b>retta</b>. Quindi puoi sostituire y con un multiplo più comodo, per esempio senza frazioni.'],
 ['p', 'Se y ha lunghezza 1 il denominatore sparisce: p = (x · y) y. È il motivo per cui i versori sono comodi, ed è la formula della componente lungo un asse che usi in fisica.'],
 ['p', 'La stessa formula serve anche per la <b>riflessione</b>. Se togli la parte lungo y una volta arrivi sul piano perpendicolare a y; se la togli due volte arrivi dall’altra parte: x − 2p. La ritroverai con le isometrie.'],
 ['err', 'Dividere per x · x, o per la lunghezza di y invece che per il suo quadrato. Il controllo x − p perpendicolare a y prende dieci secondi e scopre entrambi. Attenzione anche alla domanda: «proiezione di x su y» sta sulla retta di y, non su quella di x.'],
 ['ricorda', ['Ortogonali: x · y = 0.', 'p = (x · y)/(y · y) · y.', 'Controllo: (x − p) · y = 0.', 'Conta la retta di y, non la sua lunghezza.', 'Nel piano: (a, b) ⊥ (−b, a).']],
 ['prova', [['Proiezione di (0, 5) su (1, 1)?', '(5/2, 5/2).'], ['La proiezione di x su y è y stesso. Che cosa sai di x?', 'x · y = y · y, cioè x − y è perpendicolare a y.'], ['Se p = x, come sono x e y?', 'x è multiplo di y.']]]
] },

'd14b-3': { domanda: 'Come raddrizzi una base storta?', pezzi: [
 ['p', 'In una base qualunque, per trovare le coordinate devi risolvere un sistema. In una base di vettori perpendicolari fra loro bastano delle divisioni. Conviene quindi raddrizzare la base una volta sola, e poi guadagnare a ogni conto.'],
 ['h', 'Perché una base ortogonale è comoda'],
 ['p', 'Primo fatto: vettori <b>non nulli</b> a due a due ortogonali sono automaticamente indipendenti. Se una loro combinazione fa zero, moltiplicala per e<sub>j</sub>: spariscono tutti i termini tranne uno e resta λ<sub>j</sub>(e<sub>j</sub> · e<sub>j</sub>) = 0, quindi λ<sub>j</sub> = 0.'],
 ['f', 'x = x₁e₁ + … + x<sub>n</sub>e<sub>n</sub> ⟹ x<sub>i</sub> = ' + T.fr('x · e<sub>i</sub>', 'e<sub>i</sub> · e<sub>i</sub>'), [['e₁, …, e<sub>n</sub>', 'base <b>ortogonale</b>: ipotesi indispensabile'], ['x<sub>i</sub>', 'coordinata = coefficiente di Fourier'], ['se è <b>ortonormale</b>', 'ogni e<sub>i</sub> ha lunghezza 1 e resta x<sub>i</sub> = x · e<sub>i</sub>']]],
 ['p', 'La dimostrazione è la stessa di prima: moltiplica x per e<sub>i</sub> e guarda che cosa sopravvive.'],
 ['h', 'Il metodo di Gram-Schmidt'],
 ['p', 'Tieni il primo vettore. Dal secondo togli l’ombra che fa sul primo. Dal terzo togli le ombre che fa sui due già sistemati. E così via.'],
 ['f', 'e₁ = f₁<br>e₂ = f₂ − ' + T.fr('f₂ · e₁', 'e₁ · e₁') + ' e₁<br>e₃ = f₃ − ' + T.fr('f₃ · e₁', 'e₁ · e₁') + ' e₁ − ' + T.fr('f₃ · e₂', 'e₂ · e₂') + ' e₂', [['f₁, f₂, f₃', 'vettori di partenza, indipendenti'], ['e₁, e₂, e₃', 'vettori ortogonali'], ['fatto', 'e₁, …, e<sub>k</sub> generano lo stesso sottospazio di f₁, …, f<sub>k</sub>']]],
 ['fig', figGS(), 'Togliere l’ombra sul primo vettore raddrizza il secondo, senza uscire dal piano dei due.'],
 ['es', 'tre vettori (costruito)', 'Ortogonalizza f₁ = (1, 1, 0), f₂ = (1, 0, 1), f₃ = (0, 1, 1).', [
  ['e₁ = (1, 1, 0)', 'e₁ · e₁ = 2'],
  ['f₂ · e₁ = 1', 'coefficiente 1/2'],
  ['(1, 0, 1) − ' + T.fr('1', '2') + ' (1, 1, 0) = (1/2, −1/2, 1)', 'moltiplico per 2'],
  ['e₂ = (1, −1, 2)', 'e₂ · e₂ = 6'],
  ['f₃ · e₁ = 1, f₃ · e₂ = 1', 'coefficienti 1/2 e 1/6'],
  ['(−2/3, 2/3, 2/3)', 'f₃ meno le due ombre; moltiplico per 3/2'],
  ['e₃ = (−1, 1, 1)', 'controllo: con e₁ fa 0, con e₂ fa 0']],
  '(1, 1, 0), (1, −1, 2), (−1, 1, 1).'],
 ['idea', 'Appena un vettore esce con le frazioni, moltiplicalo per togliere i denominatori. La perpendicolarità non cambia, e i conti dopo diventano molto più puliti.'],
 ['es', 'l’esempio delle note (p. 93)', 'Base (2, 0, 3), (−1, 0, 5), (10, −7, 2) di R³.', [
  ['−2 + 15 = 13 e 4 + 9 = 13', 'f₂ · e₁ ed e₁ · e₁: coefficiente 1'],
  ['e₂ = (−3, 0, 2)', '(−1, 0, 5) − (2, 0, 3)'],
  ['20 + 6 = 26', 'f₃ · e₁: coefficiente 2'],
  ['−30 + 4 = −26', 'f₃ · e₂: coefficiente −2'],
  ['e₃ = (0, −7, 0)', '(10, −7, 2) − (4, 0, 6) + (−6, 0, 4)']],
  '(2, 0, 3), (−3, 0, 2), (0, −7, 0).'],
 ['h', 'Usare la base appena trovata'],
 ['p', 'Coordinate di (3, 1, 2) nella base (1, 1, 0), (1, −1, 2), (−1, 1, 1): i prodotti sono 4, 6 e 0, le norme al quadrato 2, 6 e 3. Coordinate 2, 1 e 0. Infatti 2(1, 1, 0) + (1, −1, 2) = (3, 1, 2). Nessun sistema.'],
 ['p', 'Per una base <b>ortonormale</b> dividi ogni vettore per la sua lunghezza, ma solo alla fine: (1, 1, 0)/√2, (1, −1, 2)/√6, (−1, 1, 1)/√3. Normalizzare durante il procedimento riempie i conti di radici.'],
 ['p', 'Con i polinomi e f · g = ∫ f(t)g(t) dt fra −1 e 1 si procede allo stesso modo. 1 e t sono già ortogonali. Per t² la proiezione su 1 è (2/3)/2 = 1/3, quella su t è zero: e₃ = t² − 1/3.'],
 ['err', 'Proiettare f₃ su f₂ invece che su <b>e₂</b>. Si toglie l’ombra solo rispetto a vettori già perpendicolari fra loro, altrimenti una parte viene tolta due volte. Se alla fine un e<sub>k</sub> esce nullo, i vettori di partenza erano dipendenti: non è un errore di conto.'],
 ['ricorda', ['Ortogonali e non nulli ⟹ indipendenti.', 'Coordinata: (x · e<sub>i</sub>)/(e<sub>i</sub> · e<sub>i</sub>).', 'Togli le ombre sugli e, non sugli f.', 'Riscala per eliminare le frazioni.', 'Normalizza soltanto alla fine.']],
 ['prova', [['Il risultato dipende dall’ordine dei vettori?', 'Sì: il primo resta com’è, gli altri vengono modificati.'], ['Se f₁ e f₂ sono già ortogonali, che cosa fa il metodo?', 'Niente: il coefficiente è 0 ed e₂ = f₂.'], ['Ogni spazio euclideo di dimensione finita ha una base ortonormale?', 'Sì: parti da una base qualunque, ortogonalizza e normalizza.']]]
] },

'd15': { filo: 'Con il prodotto scalare si costruiscono lunghezza, distanza e angolo in qualunque spazio. Poi si passa dalle rette ai sottospazi: ogni sottospazio ha il suo perpendicolare, ogni vettore ha un punto più vicino, e quel punto si trova con una proiezione. La retta dei minimi quadrati, quella che usi in laboratorio, è esattamente questo.' },

'd15-1': { domanda: 'Come misuri lunghezze e angoli fra vettori che non puoi disegnare?', pezzi: [
 ['p', 'Nel piano il teorema di Pitagora dà la lunghezza: radice della somma dei quadrati. Ma x₁² + x₂² è proprio x · x. Allora rovesciamo il ragionamento e usiamo x · x come <b>definizione</b> di lunghezza al quadrato, in qualunque spazio con un prodotto scalare.'],
 ['f', '‖x‖ := √(x · x)<br>d(x, y) := ‖x − y‖', [['‖x‖', '<b>norma</b>, o lunghezza'], ['d', '<b>distanza</b> fra x e y'], ['‖λx‖', '= |λ| ‖x‖: il valore assoluto serve se λ < 0']]],
 ['p', 'Dividere un vettore non nullo per la sua norma dà un vettore di norma 1 nella stessa direzione: si dice <b>normalizzare</b>.'],
 ['h', 'La disuguaglianza che regge tutto'],
 ['f', '|x · y| ≤ ‖x‖ ‖y‖', [['nome', '<b>Cauchy-Schwarz</b>'], ['uguaglianza', '⟺ x e y sono dipendenti']]],
 ['p', 'Il motivo è geometrico. Togli da y la sua proiezione su x: resta un vettore z. La sua lunghezza al quadrato non può essere negativa, e quel numero è ‖y‖² − (x · y)²/‖x‖². Riordinando esce la disuguaglianza. Vale zero solo se z = 0, cioè se y sta sulla retta di x.'],
 ['p', 'Senza Cauchy-Schwarz non potresti parlare di angoli. Serve a garantire che la frazione qui sotto stia fra −1 e 1, altrimenti non sarebbe un coseno.'],
 ['f', 'cos θ = ' + T.fr('x · y', '‖x‖ ‖y‖'), [['θ', 'angolo fra x e y, fra 0 e π'], ['ipotesi', 'spazio <b>euclideo</b>, x e y non nulli'], ['al contrario', 'x · y = ‖x‖ ‖y‖ cos θ']]],
 ['es', 'un angolo nello spazio (costruito)', 'x = (1, 2, 2), y = (3, 0, 4). Norme, prodotto, coseno, distanza.', [
  ['‖x‖ = √9 = 3, ‖y‖ = √25 = 5', 'le norme'],
  ['x · y = 3 + 0 + 8 = 11', 'minore di 3 · 5 = 15: torna'],
  ['cos θ = 11/15', 'angolo acuto'],
  ['x − y = (−2, 2, −2)', 'differenza'],
  ['d(x, y) = √12 = 2√3', 'distanza']],
  'θ è circa 43°.'],
 ['idea', 'Il segno di x · y dice il tipo di angolo senza calcolarlo: positivo acuto, zero retto, negativo ottuso.'],
 ['h', 'Lo stesso piano, un altro metro'],
 ['p', 'Lunghezze e angoli dipendono dal prodotto scalare scelto. Con x · y = x₁y₁ − x₁y₂ − x₂y₁ + 4x₂y₂ hai e₁ · e₁ = 1, e₂ · e₂ = 4, e₁ · e₂ = −1. Quindi e₂ è lungo 2 e il coseno è −1/2: fra i vettori della base canonica ci sono 120°, non 90°. Non è un paradosso, è un altro modo di misurare.'],
 ['h', 'La via dritta è la più corta'],
 ['f', '‖x + y‖ ≤ ‖x‖ + ‖y‖', [['nome', 'disuguaglianza <b>triangolare</b>'], ['conseguenza', 'd(x, y) ≤ d(x, z) + d(z, y)'], ['uguaglianza', 'uno dei due è multiplo dell’altro con fattore ≥ 0']]],
 ['fig', figTri(), 'Andare lungo x e poi lungo y non è mai più corto che andare dritti.'],
 ['p', 'Le note avvertono che l’implicazione va in un solo verso: uguaglianza implica dipendenti, ma dipendenti non implica uguaglianza. Con y = −x il primo membro è zero e il secondo no.'],
 ['h', 'Lo sviluppo del quadrato'],
 ['f', '‖x + y‖² = ‖x‖² + 2(x · y) + ‖y‖²', [['dove vale', 'spazi euclidei'], ['x ⊥ y', 'resta ‖x‖² + ‖y‖²: <b>Pitagora</b>'], ['con il meno', '‖x − y‖² = ‖x‖² + ‖y‖² − 2‖x‖‖y‖cos θ: legge dei <b>coseni</b>']]],
 ['p', 'Questa riga vale più di tutte le altre: Pitagora, legge dei coseni e quasi ogni dimostrazione sulle norme sono suoi casi particolari. Quando un esercizio chiede di dimostrare qualcosa sulle norme, <b>eleva al quadrato e sviluppa</b>.'],
 ['es', 'norme senza conoscere i vettori (costruito)', '‖x‖ = 2, ‖y‖ = 5, angolo di 60°. Trova ‖x − y‖.', [
  ['x · y = 2 · 5 · 1/2 = 5', 'cos 60° = 1/2'],
  ['‖x − y‖² = 4 − 10 + 25 = 19', 'sviluppo con il meno']],
  '‖x − y‖ = √19.'],
 ['p', 'Nel caso hermitiano x · y e y · x sono coniugati, quindi il termine di mezzo diventa 2 Re(x · y). Norma, Cauchy-Schwarz e triangolare valgono ancora; l’angolo invece si definisce solo nel caso reale.'],
 ['err', 'Scrivere ‖x + y‖ = ‖x‖ + ‖y‖ o ‖x + y‖² = ‖x‖² + ‖y‖² senza controllare l’angolo. La prima vuole vettori con lo stesso verso, la seconda vettori ortogonali. E ‖−3x‖ è 3‖x‖, non −3‖x‖.'],
 ['ricorda', ['‖x‖ = √(x · x), d = ‖x − y‖.', '|x · y| ≤ ‖x‖‖y‖.', 'cos θ = (x · y)/(‖x‖‖y‖).', '‖x + y‖² = ‖x‖² + 2x · y + ‖y‖².', 'Dimostrazioni sulle norme: eleva al quadrato.']],
 ['prova', [['‖x‖ = 4 e x · y = −8 con ‖y‖ = 2. Che angolo formano?', '180°: è il caso di uguaglianza, y = −x/2.'], ['Normalizza (0, −3, 4).', '(0, −3/5, 4/5).'], ['‖x + y‖ = ‖x − y‖. Che cosa sai?', 'x · y = 0: sono ortogonali.']]]
] },

'd15-2': { domanda: 'Dato un piano, quali vettori sono perpendicolari a tutto il piano?', pezzi: [
 ['p', 'Pensa al pavimento e a una lampada appesa. Il filo è perpendicolare a ogni direzione del pavimento, non solo a due pareti. L’insieme di tutti i vettori così è il <b>sottospazio ortogonale</b>.'],
 ['f', 'S<sup>⊥</sup> := {x ∈ V | x · s = 0 per ogni s ∈ S}', [['S', 'un sottoinsieme qualunque, non vuoto'], ['S<sup>⊥</sup>', 'è sempre un <b>sottospazio</b>'], ['fatto', 'S<sup>⊥</sup> = ⟨S⟩<sup>⊥</sup>: contano solo i generatori']]],
 ['p', 'Il fatto dell’ultima riga è quello che rende tutto calcolabile. Se x è perpendicolare a w₁ e a w₂, lo è a ogni loro combinazione. Quindi le condizioni da imporre sono poche: una per generatore.'],
 ['fig', figOrto(), 'Un piano di R³ e la sua retta perpendicolare. Le dimensioni sommano a 3.'],
 ['h', 'Da generatori a equazioni, e ritorno'],
 ['p', 'Ogni condizione x · w = 0 è un’equazione omogenea che ha come coefficienti le componenti di w. Per esempio {(a, b, c)}<sup>⊥</sup> in R³ è il piano ax + by + cz = 0. Leggilo nei due versi.'],
 ['tab', ['W è dato con', 'W⊥ si trova'], [['generatori', 'risolvendo il sistema che li ha come righe'], ['equazioni', 'prendendo i vettori dei coefficienti']]],
 ['es', 'da generatori (costruito)', 'W = ⟨(1, 2, 0, 1), (0, 1, 1, −1)⟩ in R⁴. Trova W<sup>⊥</sup>.', [
  ['x + 2y + t = 0', 'perpendicolare al primo'],
  ['y + z − t = 0', 'perpendicolare al secondo'],
  ['x = −2y − t, z = t − y', 'libere y e t'],
  ['y = 1, t = 0: (−2, 1, −1, 0)', 'primo generatore'],
  ['y = 0, t = 1: (−1, 0, 1, 1)', 'secondo generatore']],
  'W<sup>⊥</sup> = ⟨(−2, 1, −1, 0), (−1, 0, 1, 1)⟩, dimensione 2.'],
 ['es', 'da equazioni (costruito)', 'W: x + y − z = 0 e 2x − t = 0 in R⁴. Trova W<sup>⊥</sup>.', [
  ['(1, 1, −1, 0)', 'coefficienti della prima'],
  ['(2, 0, 0, −1)', 'coefficienti della seconda'],
  ['due vettori indipendenti', 'dim W<sup>⊥</sup> = 2, dim W = 4 − 2 = 2']],
  'W<sup>⊥</sup> = ⟨(1, 1, −1, 0), (2, 0, 0, −1)⟩, senza risolvere niente.'],
 ['idea', 'Le equazioni di W <b>sono</b> i generatori di W<sup>⊥</sup>, scritti in un altro modo. È lo stesso vettore (a, b, c) che in geometria chiamavi vettore normale del piano.'],
 ['h', 'Insieme riempiono lo spazio'],
 ['f', 'V = W ⊕ W<sup>⊥</sup><br>dim W + dim W<sup>⊥</sup> = dim V', [['ipotesi', 'V euclideo o hermitiano, di dimensione finita'], ['W ∩ W<sup>⊥</sup> = {0}', 'un vettore comune è perpendicolare a sé stesso'], ['conseguenza', '(W<sup>⊥</sup>)<sup>⊥</sup> = W']]],
 ['p', 'Somma diretta vuol dire che ogni v si spezza in un solo modo in una parte dentro W e una perpendicolare a W. Come si trovano quelle due parti è l’argomento della pagina sulla proiezione. Se unisci una base ortogonale di W e una di W<sup>⊥</sup> hai una base ortogonale di V.'],
 ['p', 'Usa la somma delle dimensioni come controllo: se W ha dimensione 2 in R⁵, un W<sup>⊥</sup> con due soli generatori è incompleto. E se S non è un sottospazio, (S<sup>⊥</sup>)<sup>⊥</sup> non torna S ma ⟨S⟩, il sottospazio che genera.'],
 ['p', 'C’è un legame con le matrici reali. Dire av = 0 significa che v è perpendicolare a tutte le righe di a. Quindi il nucleo di a è l’ortogonale dello spazio delle righe, e la formula delle dimensioni diventa dim Ker(a) = n − rango(a). La conoscevi già: ora ne vedi la geometria.'],
 ['h', 'Con altri prodotti scalari'],
 ['p', 'Perpendicolare dipende dal prodotto scalare. Se non è quello standard, i coefficienti delle equazioni non si leggono più dalle componenti: devi calcolare davvero x · w. Con x₁y₁ − x₁y₂ − x₂y₁ + 4x₂y₂, l’ortogonale di (1, 0) è x₁ − x₂ = 0, cioè la retta di (1, 1).'],
 ['err', 'Trovare <b>un</b> vettore perpendicolare e fermarsi. In R⁴ l’ortogonale di una retta ha dimensione 3. Altro errore: confondere ortogonale e complementare. Un complementare di W ce n’è infiniti, W<sup>⊥</sup> è uno solo.'],
 ['ricorda', ['Basta la perpendicolarità ai generatori.', 'Generatori → sistema; equazioni → coefficienti.', 'V = W ⊕ W<sup>⊥</sup> in dimensione finita.', 'dim W + dim W<sup>⊥</sup> = dim V.', '(W<sup>⊥</sup>)<sup>⊥</sup> = W.']],
 ['prova', [['Che cosa sono {0}<sup>⊥</sup> e V<sup>⊥</sup>?', 'V e {0}.'], ['Se U ⊆ W, che relazione c’è fra gli ortogonali?', 'W<sup>⊥</sup> ⊆ U<sup>⊥</sup>: più condizioni, meno soluzioni.'], ['In R³ trova l’ortogonale di ⟨(1, 0, 1), (0, 1, 0)⟩.', '⟨(1, 0, −1)⟩, che è anche la direzione del prodotto vettoriale.']]]
] },

'd15-3': { domanda: 'Qual è il punto di un piano più vicino a un punto fuori dal piano?', pezzi: [
 ['p', 'Quello che trovi scendendo in verticale. Ogni altra strada è l’ipotenusa di un triangolo rettangolo, quindi è più lunga. Questa frase è già la dimostrazione; il resto della pagina serve a calcolare quel punto.'],
 ['fig', figPiano(), 'Il triangolo v, w₀, w è rettangolo in w₀: il segmento verso w è sempre il più lungo.'],
 ['f', 'w₀ = ' + T.fr('v · e₁', 'e₁ · e₁') + ' e₁ + … + ' + T.fr('v · e<sub>m</sub>', 'e<sub>m</sub> · e<sub>m</sub>') + ' e<sub>m</sub>', [['w₀', '<b>proiezione ortogonale</b> di v su W'], ['e₁, …, e<sub>m</sub>', 'base <b>ortogonale</b> di W: ipotesi indispensabile'], ['v − w₀', 'sta in W<sup>⊥</sup>']]],
 ['p', 'È la somma delle ombre sui singoli vettori della base. Funziona perché i vettori sono perpendicolari: nessuna ombra ne contiene un’altra. Il risultato non dipende dalla base ortogonale scelta.'],
 ['f', '‖v − w₀‖ ≤ ‖v − w‖ per ogni w ∈ W', [['nome', 'w₀ è l’<b>approssimazione ottimale</b> di v in W'], ['unica', 'solo w = w₀ dà l’uguaglianza'], ['‖v − w₀‖', 'è la <b>distanza</b> di v da W']]],
 ['h', 'La strada diretta'],
 ['es', 'con Gram-Schmidt (costruito)', 'W = ⟨(1, 1, 0), (0, 1, 1)⟩, v = (3, 0, 3). Trova w₀.', [
  ['prodotto dei generatori: 1', 'non sono ortogonali'],
  ['(0, 1, 1) − ' + T.fr('1', '2') + ' (1, 1, 0) = (−1/2, 1/2, 1)', 'Gram-Schmidt; moltiplico per 2'],
  ['e₁ = (1, 1, 0), e₂ = (−1, 1, 2)', 'base ortogonale di W'],
  ['v · e₁ = 3, coefficiente 3/2', 'e₁ · e₁ = 2'],
  ['v · e₂ = 3, coefficiente 1/2', 'e₂ · e₂ = 6'],
  ['(3/2, 3/2, 0) + (−1/2, 1/2, 1) = (1, 2, 1)', 'somma delle ombre']],
  'w₀ = (1, 2, 1).'],
 ['p', 'Controllo: v − w₀ = (2, −2, 2). Con (1, 1, 0) fa 0 e con (0, 1, 1) fa 0. Puoi controllare con i generatori di partenza, non serve la base nuova.'],
 ['h', 'La scorciatoia dall’altra parte'],
 ['p', 'Se W<sup>⊥</sup> è più piccolo di W, proietta su W<sup>⊥</sup> e <b>sottrai</b>. Per un piano di R³ vuol dire usare il vettore normale: una sola ombra invece di due.'],
 ['es', 'con il vettore normale (costruito)', 'Gli stessi W e v = (3, 0, 3).', [
  ['n = (1, −1, 1)', 'perpendicolare ai due generatori'],
  ['v · n = 6, n · n = 3', 'coefficiente 2'],
  ['v − 2n = (3, 0, 3) − (2, −2, 2)', 'tolgo la parte perpendicolare'],
  ['(1, 2, 1)', 'stesso risultato di prima'],
  ['‖2n‖ = 2√3', 'distanza di v dal piano']],
  'Stesso punto, con una sola proiezione.'],
 ['idea', 'Prima di partire confronta le dimensioni. In R³ su un piano usa la normale. In R⁵ su una retta usa la retta. Scegli sempre la parte con meno vettori.'],
 ['f', 'd(v, W) = ' + T.fr('|v · n|', '‖n‖'), [['W', 'sottospazio di equazione x · n = 0'], ['n', 'vettore normale, non nullo'], ['origine', 'è la lunghezza della parte che hai tolto']]],
 ['p', 'È la formula della distanza punto-piano, qui per un piano che passa per l’origine. Se il piano non ci passa, prima trasla tutto portando un suo punto nell’origine.'],
 ['h', 'La proiezione come operatore'],
 ['p', 'La funzione che manda v in w₀ è lineare. Applicarla due volte non cambia nulla: chi è già in W resta fermo. Quindi i suoi autovalori sono 1, con autospazio W, e 0, con autospazio W<sup>⊥</sup>. Poiché le dimensioni sommano a n, la proiezione è sempre diagonalizzabile. In R³, su un piano, la sua traccia è 2.'],
 ['err', 'Usare la formula con una base <b>non ortogonale</b>. Con i generatori (1, 1, 0) e (0, 1, 1) dell’esempio daresti due coefficienti 3/2 e otterresti (3/2, 3, 3/2). Lo scarto (3/2, −3, 3/2) non è perpendicolare a W: la direzione comune ai due vettori è stata contata due volte.'],
 ['ricorda', ['Prima base ortogonale, poi somma delle ombre.', 'Oppure: v meno la proiezione su W<sup>⊥</sup>.', 'v − w₀ ⊥ W: controllo sui generatori.', 'w₀ è il punto di W più vicino, unico.', 'Distanza = ‖v − w₀‖.']],
 ['prova', [['v sta già in W. Quanto vale w₀?', 'v stesso, con distanza 0.'], ['Proiezione di (1, 2, 3) sul piano xy?', '(1, 2, 0).'], ['v ⊥ W. Quanto vale la proiezione di v su W?', '0: il punto di W più vicino è l’origine.']]]
] },

'd15-4': { domanda: 'Hai dei punti sperimentali quasi allineati: quale retta scegli?', pezzi: [
 ['p', 'Appendi pesi a una molla e misuri gli allungamenti. La teoria dice che i punti stanno su una retta, ma gli errori di misura li spostano un po’. Nessuna retta passa per tutti. Vuoi quella che sbaglia di meno nel complesso.'],
 ['p', 'Per ogni punto lo <b>scarto</b> è la differenza fra valore previsto e valore misurato, in verticale. Sommare gli scarti non va bene, perché quelli positivi e negativi si annullano. Si sommano i quadrati.'],
 ['f', '(a + bx₁ − y₁)² + … + (a + bx<sub>n</sub> − y<sub>n</sub>)²', [['f(x) = a + bx', 'la retta cercata'], ['(x<sub>i</sub>, y<sub>i</sub>)', 'le misure'], ['a, b', 'da scegliere per rendere la somma <b>minima</b>']]],
 ['fig', figMin(), 'I tre punti dell’esempio e la loro retta. I segmenti verticali sono gli scarti.'],
 ['h', 'Il cambio di prospettiva'],
 ['p', 'Quella somma di quadrati è una distanza al quadrato, ma non nel piano del grafico: in Rⁿ, dove n è il numero di misure. Metti i valori misurati in un unico vettore v. I valori previsti formano un altro vettore w.'],
 ['f', 'v = (y₁, …, y<sub>n</sub>)<br>w = a(1, …, 1) + b(x₁, …, x<sub>n</sub>)', [['w', 'al variare di a e b percorre il sottospazio W'], ['W', 'generato da (1, …, 1) e (x₁, …, x<sub>n</sub>)'], ['obiettivo', 'il w di W più vicino a v']]],
 ['idea', 'Il problema «quale retta approssima meglio?» diventa «quale punto di W è più vicino a v?». E questo lo sai già fare: è la <b>proiezione ortogonale</b>. Tre punti nel piano sono un solo punto nello spazio.'],
 ['h', 'Il procedimento'],
 ['p', 'La base (1, …, 1), (x₁, …, x<sub>n</sub>) di solito non è ortogonale. Gram-Schmidt qui ha un significato semplice: la proiezione delle x su (1, …, 1) è la loro <b>media</b>, quindi il secondo vettore diventa quello degli scarti dalla media.'],
 ['f', 'x′ = (x₁ − x̄, …, x<sub>n</sub> − x̄)<br>b = ' + T.fr('v · x′', 'x′ · x′') + ', a = ȳ − b x̄', [['x̄, ȳ', 'medie delle x e delle y'], ['b', 'pendenza: coefficiente di Fourier di v su x′'], ['a', 'la retta passa per il punto delle medie'], ['ipotesi', 'almeno due ascisse diverse, così x′ ≠ 0']]],
 ['es', 'tre punti (costruito)', 'Punti (0, 1), (1, 1), (2, 4). Trova la retta.', [
  ['x̄ = 1, ȳ = 2', 'medie: 3 diviso 3 e 6 diviso 3'],
  ['x′ = (−1, 0, 1)', 'x′ · x′ = 2'],
  ['v · x′ = −1 + 0 + 4 = 3', 'v = (1, 1, 4)'],
  ['b = 3/2', 'pendenza'],
  ['a = 2 − 3/2 = 1/2', 'passaggio per (1, 2)']],
  'f(x) = 1/2 + 3x/2.'],
 ['p', 'Valori previsti: 1/2, 2, 7/2. Scarti: −1/2, 1, −1/2. La loro somma è zero, e anche la somma pesata con le x: 0 + 1 − 1 = 0. Sono le due condizioni di ortogonalità, e sono il controllo più rapido. La somma dei quadrati è 1/4 + 1 + 1/4 = 3/2.'],
 ['p', 'La retta per il primo e l’ultimo punto, 1 + 3x/2, sembra ragionevole: azzera due scarti su tre. Ma sul secondo sbaglia di 3/2, e il quadrato è 9/4, più di 3/2. I quadrati preferiscono molti errori piccoli a uno grande.'],
 ['h', 'La via con il sistema'],
 ['p', 'Se non vuoi ortogonalizzare, imponi direttamente che lo scarto sia perpendicolare ai due generatori. Ottieni un sistema 2 × 2:'],
 ['f', 'n a + (Σx) b = Σy<br>(Σx) a + (Σx²) b = Σxy', [['Σ', 'somma su tutte le misure'], ['prima riga', 'scarto ⊥ (1, …, 1)'], ['seconda riga', 'scarto ⊥ (x₁, …, x<sub>n</sub>)']]],
 ['p', 'Nell’esempio: 3a + 3b = 6 e 3a + 5b = 9. Sottraendo, 2b = 3: di nuovo b = 3/2 e a = 1/2. Le note lasciano il conto con Gram-Schmidt; il sistema è un’alternativa equivalente.'],
 ['h', 'Oltre la retta'],
 ['p', 'Il metodo non chiede che la funzione sia una retta. Chiede che i <b>coefficienti</b> compaiano in modo lineare. Per una parabola a + bx + cx² aggiungi a W il vettore dei quadrati (x₁², …, x<sub>n</sub>²) e proietti su tre vettori. Per una costante proietti solo su (1, …, 1) e trovi la media: ecco perché di misure ripetute si fa la media.'],
 ['err', 'Confondere i due spazi. W non è la retta nel grafico: è un piano dentro Rⁿ. E gli scarti si misurano in verticale, non perpendicolarmente alla retta del grafico: l’ortogonalità vive in Rⁿ.'],
 ['ricorda', ['Minimi quadrati = proiezione di v su W.', 'W generato da (1, …, 1) e dalle x.', 'b = (v · x′)/(x′ · x′), con x′ scarti dalla media.', 'La retta passa per (x̄, ȳ).', 'Controllo: gli scarti sommano a zero.']],
 ['prova', [['Che cosa succede se i punti sono perfettamente allineati?', 'v sta in W: la proiezione è v e tutti gli scarti sono 0.'], ['Tre misure con la stessa ascissa: perché il metodo si blocca?', 'x′ = 0: i due generatori sono dipendenti e la pendenza non è determinata.'], ['La retta è f(x) = 2 + 3x e x̄ = 4. Quanto vale ȳ?', '14.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
