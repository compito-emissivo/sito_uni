/* Teoria del Blocco 12 di algebra · settimana 16 (isometrie lineari e affini, matrici ortogonali). Fonte: note di D'Adderio 2025/26 p. 101-107.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figBase() {
 var d = function (alt, a, b, x, t, na, nb) { return U.piano(190, 200, 84, 128, 44, alt, function (p) { return U.fr(p(0, 0), p(a[0], a[1]), C.p) + U.fr(p(0, 0), p(b[0], b[1]), C.d) + U.fr(p(0, 0), p(x[0], x[1]), C.s) + U.tx(p(a[0], a[1]), na[0], na[1], na[2], { c: C.p, b: 1 }) + U.tx(p(b[0], b[1]), nb[0], nb[1], nb[2], { c: C.d, b: 1 }) + s(95, 194, t, { a: 'middle', b: 1 }); }, 30); };
 var c = 5 / 13, q = 12 / 13;
 return [d('La base standard e il vettore di coordinate 2 e 1.', [1, 0], [0, 1], [2, 1], 'coordinate (2, 1)', [-6, 20, 'e₁'], [8, -2, 'e₂']), d('La base ruotata e il vettore che ha le stesse coordinate 2 e 1 nella nuova base.', [c, q], [-q, c], [2 * c - q, 2 * q + c], 'ancora (2, 1)', [8, 4, 'f₁'], [-10, -8, 'f₂'])];
}
function figOrt() {
 return T.svg(330, 176, 'La trasposta per la matrice: ogni posto è il prodotto scalare di due colonne, quindi uno sulla diagonale e zero fuori.', [0, 1, 2].map(function (i) { return [0, 1, 2].map(function (j) { var e = i === j; return T.riq(118 + 62 * j, 34 + 40 * i, 56, 34, { c: e ? C.ok : C.mu, f: e ? C.ok : 'none', op: 0.16 }) + s(146 + 62 * j, 56 + 40 * i, e ? '1' : '0', { a: 'middle', c: e ? C.ok : C.mu, b: 1 }); }).join('') + s(104, 56 + 40 * i, 'colonna ' + (i + 1), { a: 'end', c: C.p }) + s(146 + 62 * i, 22, 'col. ' + (i + 1), { a: 'middle', c: C.p }); }).join('') + s(165, 170, 'riga di aᵀ per colonna di a', { a: 'middle' }));
}
function figDue() {
 var g = Math.PI / 180, v = function (a, r) { return [r * Math.cos(a * g), r * Math.sin(a * g)]; };
 return [U.piano(190, 200, 60, 146, 48, 'Rotazione: ogni vettore gira dello stesso angolo.', function (p) { return U.fr(p(0, 0), p(2, 0), C.p) + U.fr(p(0, 0), p(v(50, 2)[0], v(50, 2)[1]), C.ok) + T.arco(60, 146, 32, 0, 50, C.s) + U.tx(p(v(25, 1)[0], v(25, 1)[1]), 2, 4, 'α', { c: C.s, b: 1 }) + s(95, 192, 'rotazione: det 1', { a: 'middle', b: 1 }); }, 24),
  U.piano(190, 200, 60, 146, 48, 'Riflessione: il vettore passa dall’altra parte dell’asse, che sta a metà angolo.', function (p) { var m = v(25, 2.5), n = v(50, 2); return U.li(p(-0.5, -0.5 * Math.tan(25 * g)), p(m[0], m[1]), C.s, 1, 2) + U.fr(p(0, 0), p(2, 0), C.p) + U.fr(p(0, 0), p(n[0], n[1]), C.ok) + U.li(p(2, 0), p(n[0], n[1]), C.mu, 1, 1) + U.tx(p(m[0], m[1]), -6, -10, 'asse', { a: 'middle', c: C.s, b: 1 }) + s(95, 192, 'riflessione: det −1', { a: 'middle', b: 1 }); }, 24)];
}
function figAsse() {
 return U.spazio(330, 246, 140, 150, 42, 'Rotazione dello spazio: l’asse resta fermo e il piano perpendicolare gira.', [2.6, 3.9, 3.2], function (p) { var G = [], i, a; for (i = 0; i < 60; i++) { a = i * Math.PI / 30; G.push(p(1.5 * Math.cos(a), 1.5 * Math.sin(a), 0)); } var c = Math.cos(1.9), q = Math.sin(1.9); return U.area(G, C.p, 0.16) + U.li(p(0, 0, -0.9), p(0, 0, 2.8), C.s, 0, 2.6) + U.fr(p(0, 0, 0), p(1.5 * Math.cos(5.2), 1.5 * Math.sin(5.2), 0), C.p) + U.fr(p(0, 0, 0), p(1.5 * (Math.cos(5.2) * c - Math.sin(5.2) * q), 1.5 * (Math.sin(5.2) * c + Math.cos(5.2) * q), 0), C.ok) + U.tx(p(0, 0, 2.2), 12, 4, 'asse: autovalore 1', { c: C.s, b: 1 }) + s(165, 236, 'il piano perpendicolare gira di θ', { a: 'middle', c: C.p, b: 1 }); });
}
function figPiano() {
 return T.svg(334, 220, 'Riflessione rispetto a un piano che non passa per l’origine: il punto v e la sua immagine stanno sulla stessa perpendicolare, a distanza uguale.', U.area([[24, 142], [100, 90], [318, 90], [242, 142]], C.p, 0.18) + L(170, 26, 170, 116, C.s, 2) + L(170, 116, 170, 204, C.s, 2, 1) + P(170, 26, 4.5, C.tx) + P(170, 116, 4.5, C.ok) + P(170, 204, 4.5, C.d) + s(182, 30, 'v', { b: 1 }) + s(182, 208, 'T(v)', { c: C.d, b: 1 }) + s(182, 120, 'punto medio', { c: C.ok }) + F(76, 122, 76, 62, C.p) + s(66, 66, 'n', { a: 'end', c: C.p, b: 1 }) + s(158, 62, 'uguale', { a: 'end', c: C.s }) + s(158, 178, 'uguale', { a: 'end', c: C.s }));
}

SITO.teoria('algebra2', 'b12', U.V({
'd16': { filo: 'Nel blocco precedente hai imparato a misurare lunghezze e angoli. Adesso cerchi le trasformazioni che non rovinano nessuna misura: spostano un oggetto senza deformarlo. Sono poche, si riconoscono da un conto solo e hanno l’inversa più comoda che esista.' },

'd16-1': { domanda: 'Come muovi un oggetto rigido senza deformarlo, tenendo fermo un punto?', pezzi: [
 ['p', 'Prendi un libro, tieni fermo uno spigolo e giralo come vuoi. Le lunghezze dei lati non cambiano, gli angoli nemmeno. Se conosci la nuova posizione dei tre spigoli che partono dal punto fermo, sai dov’è finito ogni punto del libro. Queste due osservazioni sono tutta la pagina: conservare le misure, ed essere decisi da una base.'],
 ['f', 'α(x) · α(y) = x · y per ogni x, y', [['α', '<b>isometria lineare</b>: operatore lineare invertibile di uno spazio euclideo o hermitiano'], ['ipotesi', 'lo stesso prodotto scalare prima e dopo']]],
 ['p', 'Si chiede solo di conservare il prodotto scalare, ma da lì seguono tutte le misure, perché sono tutte costruite con lui.'],
 ['tab', ['Si conserva', 'Perché'], [['lunghezza', '‖α(x)‖² = α(x) · α(x) = x · x'], ['distanza', 'α(x) − α(y) = α(x − y)'], ['angolo', 'il coseno usa solo prodotti e norme'], ['ortogonalità', 'x · y = 0 resta 0']]],
 ['idea', 'Vale anche il contrario: un operatore lineare che conserva tutte le <b>lunghezze</b> conserva il prodotto scalare. Basta sviluppare ‖x + y‖² = ‖x‖² + ‖y‖² + 2x · y: se conosci tre lunghezze, conosci x · y. (Così com’è scritta, la formula è per il caso reale.)'],
 ['h', 'Perché servono le basi ortonormali'],
 ['p', 'In una base ortonormale e₁, …, e<sub>n</sub> ogni prodotto scalare diventa quello standard. Se x ha coordinate x₁, …, x<sub>n</sub> e y ha coordinate y₁, …, y<sub>n</sub>, i prodotti misti spariscono e resta:'],
 ['f', 'x · y = x₁y₁ + x₂y₂ + … + x<sub>n</sub>y<sub>n</sub>', [['x<sub>i</sub>, y<sub>i</sub>', 'coordinate nella base ortonormale'], ['caso complesso', 'le y<sub>i</sub> vanno coniugate']]],
 ['p', 'La formula non dipende da quale base ortonormale hai scelto. Quindi se sposti la base in un’altra base ortonormale e tieni le stesse coordinate, il prodotto non si accorge di niente.'],
 ['fig', figBase(), 'Il vettore giallo ha sempre coordinate 2 e 1: prima rispetto a e₁, e₂, poi rispetto a f₁, f₂. La lunghezza è la stessa.'],
 ['h', 'Una base ortonormale decide tutto'],
 ['p', 'Teorema (note, 16.2): date due basi ortonormali con lo stesso numero di vettori, esiste <b>una e una sola</b> isometria lineare che manda la prima nella seconda, nell’ordine.'],
 ['ul', ['<b>Una sola</b>: un operatore lineare è deciso dai valori su una base.', '<b>Esiste</b>: definisci α per linearità. Le coordinate non cambiano, quindi il prodotto nemmeno.', '<b>Invertibile</b>: manda una base in una base.']],
 ['es', 'dove finisce un vettore (costruito)', 'α manda (1, 0) in f₁ = (5/13, 12/13) e (0, 1) in f₂ = (−12/13, 5/13). Trova α(2, 1).', [
  ['25 + 144 = 169', 'f₁ e f₂ hanno norma 1'],
  ['−60 + 60 = 0', 'e sono perpendicolari: α è un’isometria'],
  ['α(2, 1) = 2f₁ + f₂', 'linearità'],
  ['= (10 − 12, 24 + 5)/13', 'sommo le componenti'],
  ['= (−2/13, 29/13)', 'immagine'],
  ['(4 + 841)/169 = 5', 'controllo: anche 2² + 1² = 5']],
  'α(2, 1) = (−2/13, 29/13).'],
 ['h', 'Quando i dati sono incompleti'],
 ['p', 'Se conosci le immagini di <b>tutti</b> i vettori di una base ortonormale tranne uno, il posto che manca è quasi obbligato. Deve essere lungo 1 e perpendicolare agli altri. In uno spazio euclideo questi vettori stanno su una retta, e su una retta i vettori lunghi 1 sono due, opposti. Se invece ne mancano due o più hai infinite scelte, perché puoi ruotare dentro il sottospazio rimasto.'],
 ['p', 'Prima di contare controlla sempre i dati. Se due vettori perpendicolari dovessero andare in due vettori non perpendicolari, o se una lunghezza cambiasse, non esisterebbe nessuna isometria.'],
 ['err', 'Controllare solo che le lunghezze dei vettori della <b>base</b> si conservino. Non basta: (1, 0) → (1, 0) e (0, 1) → (3/5, 4/5) conserva le due lunghezze, ma i due vettori non sono più perpendicolari. Servono lunghezze <b>e</b> prodotti fra vettori diversi.'],
 ['ricorda', ['Isometria: α(x) · α(y) = x · y.', 'Si conservano norme, distanze, angoli.', 'Base ortonormale in base ortonormale.', 'Una coppia di basi, una sola isometria.', 'Manca un vettore: due scelte (caso reale).']],
 ['prova', [['α(x) = 2x è un’isometria?', 'No: raddoppia le lunghezze. Conserva solo gli angoli.'], ['α isometria e α(x) = 0. Che cosa sai di x?', '‖x‖ = ‖0‖ = 0, quindi x = 0: un’isometria è iniettiva.'], ['Composta e inversa di isometrie sono isometrie?', 'Sì: se ogni passaggio conserva il prodotto, lo conserva anche la catena, e tornando indietro pure.']]]
] },

'd16-2': { domanda: 'Come riconosci un’isometria guardando soltanto la sua matrice?', pezzi: [
 ['p', 'Le colonne di una matrice sono le immagini dei vettori della base standard. Un’isometria manda una base ortonormale in una base ortonormale. Mettendo insieme le due frasi: le colonne devono essere lunghe 1 e perpendicolari fra loro. Non c’è altro da controllare.'],
 ['h', 'La trasposta'],
 ['p', 'La <b>trasposta</b> a<sup>T</sup> si ottiene scrivendo le righe di a come colonne. Una matrice m × n diventa n × m. Su C serve spesso anche coniugare ogni numero: si parla allora di trasposta coniugata.'],
 ['tab', ['Regola', 'Nota'], [['(a + b)<sup>T</sup> = a<sup>T</sup> + b<sup>T</sup>', 'stessa taglia'], ['(λa)<sup>T</sup> = λa<sup>T</sup>', 'con il coniugio esce λ coniugato'], ['(ab)<sup>T</sup> = b<sup>T</sup>a<sup>T</sup>', 'l’ordine <b>si inverte</b>'], ['(a<sup>−1</sup>)<sup>T</sup> = (a<sup>T</sup>)<sup>−1</sup>', 'se a è invertibile'], ['det(a<sup>T</sup>) = det(a)', 'righe e colonne valgono uguale']]],
 ['p', 'L’inversione dell’ordine è la stessa delle calze e delle scarpe: le infili in un ordine, le togli nell’altro. Per ricordarla guarda le taglie: se a è 2 × 5 e b è 5 × 3, solo b<sup>T</sup>a<sup>T</sup> è un prodotto possibile.'],
 ['h', 'La condizione'],
 ['f', 'a<sup>T</sup>a = I ⟺ a<sup>−1</sup> = a<sup>T</sup>', [['a', 'matrice reale quadrata: si dice <b>ortogonale</b>'], ['posto i, j di a<sup>T</sup>a', 'colonna i scalare colonna j'], ['su C', 'trasposta <b>coniugata</b> al posto di a<sup>T</sup>: a si dice <b>unitaria</b>']]],
 ['fig', figOrt(), 'Il conto a<sup>T</sup>a fa tutti i prodotti scalari fra colonne in una volta sola.'],
 ['p', 'Poiché l’inversa sinistra di una matrice quadrata è anche destra, vale pure aa<sup>T</sup> = I: anche le <b>righe</b> sono ortonormali. Ti basta controllare le une o le altre.'],
 ['idea', 'Invertire una matrice di solito costa una riduzione completa. Qui basta scambiare righe e colonne. Per questo si cercano basi ortonormali: il cambio di base si inverte senza conti.'],
 ['es', 'un sistema senza Gauss (costruito)', 'a = (1/3)·[[1 −2 2; 2 −1 −2; 2 2 1]]. Risolvi ax = (3, 6, 0).', [
  ['1 + 4 + 4 = 9', 'ogni colonna, senza il fattore 1/3, ha somma dei quadrati 9: norma 1'],
  ['−2 − 2 + 4 = 0', 'prima e seconda colonna'],
  ['2 − 4 + 2 = 0', 'prima e terza'],
  ['−4 + 2 + 2 = 0', 'seconda e terza: a è ortogonale'],
  ['x = a<sup>T</sup>(3, 6, 0)', 'l’inversa è la trasposta'],
  ['x₁ = (3 + 12)/3 = 5', 'prima colonna di a'],
  ['x₂ = (−6 − 6)/3 = −4', 'seconda colonna'],
  ['x₃ = (6 − 12)/3 = −2', 'terza colonna']],
  'x = (5, −4, −2). Controllo: 25 + 16 + 4 = 45 = 9 + 36, le norme coincidono.'],
 ['h', 'Il caso complesso'],
 ['p', 'La matrice [[0 −i; i 0]] è una delle matrici di Pauli citate nelle note. Le colonne sono (0, i) e (−i, 0): lunghezza 1 e prodotto hermitiano zero. Quindi è unitaria. Senza coniugare avresti trovato i² = −1 come lunghezza al quadrato: un segnale che il coniugio serve davvero.'],
 ['h', 'Due gruppi'],
 ['p', 'Le matrici ortogonali n × n formano l’insieme O<sub>n</sub>, le unitarie U<sub>n</sub>. Moltiplicando due elementi resti dentro, e così pure invertendo. In simboli: (ab)<sup>T</sup>(ab) = b<sup>T</sup>a<sup>T</sup>ab = b<sup>T</sup>b = I. Dal determinante segue poi una condizione semplice:'],
 ['f', 'det(a)² = det(a<sup>T</sup>)·det(a) = det(I) = 1', [['caso reale', 'det(a) = 1 oppure −1'], ['caso unitario', 'det(a) ha modulo 1'], ['attenzione', 'è una condizione <b>necessaria</b>, non sufficiente']]],
 ['err', 'Dire che una matrice è ortogonale perché le colonne sono perpendicolari. Il nome inganna: devono anche avere <b>norma 1</b>. Con [[2 0; 0 3]] le colonne sono perpendicolari, ma le lunghezze cambiano. Errore gemello: concludere dal solo determinante 1.'],
 ['ricorda', ['Colonne ortonormali: norma 1 e perpendicolari.', 'a<sup>−1</sup> = a<sup>T</sup>.', '(ab)<sup>T</sup> = b<sup>T</sup>a<sup>T</sup>.', 'Su C: trasposta coniugata.', 'det = ±1 è necessario, non basta.']],
 ['prova', [['[[1 5; 0 1]] ha determinante 1. È ortogonale?', 'No: la seconda colonna ha norma √26.'], ['Una matrice diagonale reale quando è ortogonale?', 'Quando sulla diagonale ci sono solo 1 e −1.'], ['Perché bastano le colonne e non devi controllare anche le righe?', 'Perché a<sup>T</sup>a = I dà a<sup>T</sup> = a<sup>−1</sup>, e allora aa<sup>T</sup> = I è automatico.']]]
] },

'd16-3': { domanda: 'Quanti modi ci sono di muovere il piano tenendo fermo l’origine?', pezzi: [
 ['p', 'Appoggia un foglio trasparente sul tavolo e pianta uno spillo nell’origine. Puoi farlo girare attorno allo spillo, oppure staccarlo, capovolgerlo e rimetterlo giù. Non c’è altro. In matrici: due famiglie, distinte dal segno del determinante.'],
 ['h', 'Da dove vengono le due famiglie'],
 ['p', 'La prima colonna deve avere norma 1, quindi è (cos α, sin α) per qualche angolo α. La seconda ha norma 1 ed è perpendicolare alla prima: restano solo due vettori, opposti.'],
 ['f', '[[cos(α) −sin(α); sin(α) cos(α)]]', [['nome', '<b>rotazione</b> di angolo α, antioraria se α è positivo']]],
 ['f', '[[cos(α) sin(α); sin(α) −cos(α)]]', [['nome', '<b>riflessione</b> rispetto a una retta per l’origine'], ['differenza', 'solo la seconda colonna, cambiata di verso']]],
 ['tab', ['', 'Rotazione', 'Riflessione'], [['determinante', '1', '−1'], ['traccia', '2cos α', '0'], ['autovalori', 'reali solo se α è 0° o 180°', '1 e −1'], ['inversa', 'rotazione di −α', 'sé stessa']]],
 ['fig', figDue(), 'La freccia azzurra è (1, 0) ingrandita, la verde è l’immagine. Nei due casi arriva nello stesso posto: la differenza si vede sull’altro vettore della base.'],
 ['idea', 'La sola immagine di (1, 0) non basta per distinguere i due casi. Serve il verso: la rotazione lascia il giro da e₁ a e₂ antiorario, la riflessione lo rovescia. È quello che dice il segno del determinante.'],
 ['h', 'L’asse della riflessione'],
 ['p', 'Il vettore (1, 0) finisce ad angolo α. L’asse sta a metà strada, quindi forma con l’asse x un angolo α/2. In pratica conviene trovarlo senza angoli, come autospazio:'],
 ['f', '(a − I)x = 0', [['soluzioni', 'l’<b>asse</b>: i vettori fermi'], ['(a + I)x = 0', 'la direzione perpendicolare, che viene ribaltata']]],
 ['es', 'classificare una matrice (costruito)', 'a = (1/13)·[[5 12; 12 −5]]. Che isometria è?', [
  ['25 + 144 = 169', 'colonne di norma 1'],
  ['60 − 60 = 0', 'perpendicolari: ortogonale'],
  ['det = (−25 − 144)/169 = −1', 'riflessione'],
  ['−8x + 12y = 0', 'prima riga di a − I, moltiplicata per 13'],
  ['asse: (3, 2)', 'una soluzione'],
  ['a(3, 2) = (39, 26)/13 = (3, 2)', 'controllo: resta fermo']],
  'Riflessione rispetto alla retta di (3, 2). La direzione (−2, 3) cambia segno.'],
 ['p', 'Cambiando un solo segno, (1/13)·[[5 −12; 12 5]], il determinante diventa 1. È la rotazione con cos α = 5/13 e sin α = 12/13, circa 67° in senso antiorario. Il verso lo leggi dal segno di sin α, cioè dal numero in basso della prima colonna.'],
 ['h', 'Comporre due riflessioni'],
 ['p', 'Due capovolgimenti riportano il foglio con la faccia giusta: il risultato è una rotazione, perché (−1)·(−1) = 1. L’angolo si trova seguendo un vettore solo. Se il primo asse è ad angolo β e il secondo ad angolo γ, un vettore ad angolo t va prima a 2β − t e poi a 2γ − (2β − t) = t + 2(γ − β).'],
 ['f', 'S<sub>γ</sub> S<sub>β</sub> = R(2(γ − β))', [['S<sub>β</sub>', 'riflessione con asse ad angolo β: agisce per prima'], ['R(ϕ)', 'rotazione di angolo ϕ'], ['conseguenza', 'ogni rotazione del piano è composizione di due riflessioni, in infiniti modi']]],
 ['es', 'l’ordine conta (costruito)', 'Prima rifletti rispetto all’asse x, poi rispetto a y = x.', [
  ['[[0 1; 1 0]]·[[1 0; 0 −1]]', 'la prima trasformazione sta più vicina al vettore'],
  ['= [[0 −1; 1 0]]', 'prodotto'],
  ['cos α = 0, sin α = 1', 'rotazione di 90°'],
  ['2(45° − 0°) = 90°', 'torna con la formula']],
  'Rotazione di 90° antioraria. Nell’ordine opposto ottieni quella oraria.'],
 ['err', 'Leggere [[cos(α) sin(α); sin(α) −cos(α)]] come riflessione rispetto alla retta ad angolo α. L’asse è ad angolo <b>α/2</b>. Controllo rapido: con α = 90° la matrice scambia x e y, e l’asse è y = x, a 45°.'],
 ['ricorda', ['det 1: rotazione. det −1: riflessione.', 'Rotazione: il verso è il segno di sin α.', 'Riflessione: asse ad angolo α/2.', 'Asse: soluzioni di (a − I)x = 0.', 'Due riflessioni: rotazione del doppio dell’angolo.']],
 ['prova', [['Che cosa fa −I nel piano?', 'Ruota di 180°: determinante 1. Non è una riflessione.'], ['Una riflessione applicata due volte?', 'L’identità.'], ['Rotazione dopo riflessione: che cosa ottieni?', 'Determinante −1: ancora una riflessione, con un altro asse.']]]
] },

'd16-4': { domanda: 'Ti danno una matrice ortogonale 3 × 3: come capisci che cosa fa allo spazio?', pezzi: [
 ['p', 'Fai girare un mappamondo. Qualunque giro tu faccia, due punti opposti tornano dove erano: c’è un asse. Nello spazio succede sempre, e il motivo è algebrico: un polinomio di terzo grado ha almeno una radice reale.'],
 ['h', 'Gli autovalori hanno modulo 1'],
 ['p', 'Se α è un’isometria e α(x) = λx con x ≠ 0, allora ‖x‖ = ‖λx‖ = |λ|‖x‖, quindi |λ| = 1. Gli autovalori reali possibili sono solo 1 e −1. Quelli non reali arrivano a coppie coniugate, cos θ ± i sin θ, e il loro prodotto è 1.'],
 ['p', 'In dimensione 3 almeno un autovalore è reale. Prendi un suo autovettore lungo 1 e completa a base ortonormale. Il piano perpendicolare viene mandato in sé, e lì dentro hai un’isometria del piano, che conosci già. Le note arrivano così alla forma finale.'],
 ['f', '[[±1 0 0; 0 cos(θ) −sin(θ); 0 sin(θ) cos(θ)]]', [['prima direzione', 'autovettore: l’asse'], ['blocco 2 × 2', 'rotazione di θ nel piano perpendicolare all’asse'], ['base', 'ortonormale, scelta apposta per quella isometria']]],
 ['fig', figAsse(), 'Con il segno + è una rotazione. Con il segno − lo spazio viene anche riflesso rispetto al piano azzurro.'],
 ['h', 'Riconoscerla in tre conti'],
 ['p', 'La traccia non cambia con la base, quindi la leggi dalla matrice di partenza: vale det(a) + 2cos θ, con det(a) = ±1.'],
 ['tab', ['det', 'traccia', 'che cos’è'], [['1', '3', 'identità'], ['1', '1 + 2cos θ', 'rotazione di θ attorno all’asse (a − I)x = 0'], ['1', '−1', 'rotazione di 180°'], ['−1', '1', 'riflessione rispetto a un piano'], ['−1', '−1 + 2cos θ', 'riflessione composta con rotazione'], ['−1', '−3', '−I: tutti i vettori cambiano verso']]],
 ['es', 'asse e angolo (costruito)', 'a = (1/3)·[[1 −2 2; 2 −1 −2; 2 2 1]], che è ortogonale. Che isometria è?', [
  ['det(a) = 27/27 = 1', 'il fattore 1/3 esce al cubo: rotazione'],
  ['−2x − 2y + 2z = 0', 'prima riga di 3a − 3I'],
  ['2x − 4y − 2z = 0', 'seconda riga'],
  ['y = 0 e z = x', 'sommo le due: −6y = 0'],
  ['asse: (1, 0, 1)', 'direzione ferma'],
  ['traccia = 1/3', '(1 − 1 + 1)/3'],
  ['cos θ = (1/3 − 1)/2 = −1/3', 'θ circa 109°']],
  'Rotazione di circa 109° attorno alla retta di (1, 0, 1).'],
 ['p', 'Il coseno non dice il verso. Se ti serve, prendi un vettore v perpendicolare all’asse e calcola v × av. Se punta come il vettore n scelto per l’asse, la rotazione è antioraria vista dalla punta di n. Qui con v = (0, 1, 0) viene (2, 0, 2)/3, che ha il verso di (1, 0, 1): antioraria.'],
 ['h', 'Riflessione rispetto a un piano'],
 ['f', 'a(v) = v − 2 ' + T.fr('v · n', 'n · n') + ' n', [['n', 'vettore normale al piano, non nullo'], ['v · n / n · n', 'coefficiente della proiezione su n'], ['il 2', 'con 1 ti fermi sul piano, con 2 arrivi dall’altra parte'], ['ipotesi', 'il piano passa per l’origine']]],
 ['es', 'dal piano alla matrice (costruito)', 'Riflessione rispetto a 2x + y + 2z = 0.', [
  ['n = (2, 1, 2), n · n = 9', 'coefficienti del piano'],
  ['e₁ − (4/9)n = (1, −4, −8)/9', 'prima colonna: e₁ · n = 2'],
  ['e₂ − (2/9)n = (−4, 7, −4)/9', 'seconda: e₂ · n = 1'],
  ['e₃ − (4/9)n = (−8, −4, 1)/9', 'terza: e₃ · n = 2']],
  '(1/9)·[[1 −4 −8; −4 7 −4; −8 −4 1]]. È simmetrica e ha traccia 9/9 = 1: tutto torna.'],
 ['h', 'Spezzare una rotazione'],
 ['p', 'Nel piano due riflessioni danno una rotazione del doppio dell’angolo. Nello spazio vale lo stesso con due <b>piani che contengono l’asse</b>. Per scrivere una rotazione R come R₁R₂ scegli tu un piano per l’asse e calcola la sua riflessione R₁. Poiché R₁ è inversa di sé stessa, R₂ = R₁R: è una riflessione, e il suo piano è l’autospazio di 1. Agisce per prima R₂.'],
 ['err', 'Vedere determinante −1 e scrivere «riflessione» senza guardare la traccia. Nel piano sarebbe giusto, nello spazio no: serve traccia 1. La matrice −I ha determinante −1 e non lascia fermo nessun piano.'],
 ['ricorda', ['Autovalori: modulo 1.', 'det 1: rotazione, asse da (a − I)x = 0.', 'cos θ = (traccia − 1)/2 per le rotazioni.', 'det −1 e traccia 1: riflessione.', 'Riflessione: v − 2(v · n / n · n)n.']],
 ['prova', [['Rotazione con traccia 0: che angolo?', 'cos θ = −1/2, quindi 120°.'], ['La composizione di due rotazioni con assi diversi per l’origine è una rotazione?', 'Sì, o l’identità: è ortogonale con determinante 1, quindi ha un asse.'], ['Una matrice ortogonale 3 × 3 simmetrica che autovalori ha?', 'Solo 1 e −1: a² = aa<sup>T</sup> = I.']]]
] },

'd16-5': { domanda: 'E se l’oggetto si sposta davvero, senza tenere fermo l’origine?', pezzi: [
 ['p', 'Sposta una sedia da una stanza all’altra: la giri e la porti altrove. La sedia non si deforma, ma l’origine non resta ferma, quindi il movimento non è lineare. La buona notizia è che ogni spostamento rigido si divide in due pezzi: un’isometria lineare, che gira, e una traslazione, che porta.'],
 ['f', 'd(T(x), T(y)) = d(x, y) per ogni x, y', [['T', '<b>isometria affine</b>: conserva le distanze'], ['d(x, y)', '‖x − y‖'], ['non si chiede', 'che T sia lineare']]],
 ['slide', 'Nella definizione a p. 106 delle note c’è scritto d(f(x), f(x)): il secondo punto è f(y). Come è stampata, la formula direbbe che ogni distanza vale zero.'],
 ['h', 'La forma generale'],
 ['f', 'T(v) = av + b', [['a', 'matrice ortogonale n × n'], ['b', 'T(0), l’immagine dell’origine'], ['dove', 'in Rⁿ con il prodotto standard: sono <b>tutte e sole</b> così']]],
 ['p', 'La dimostrazione ha due passi. Primo: togli la traslazione. La funzione T(v) − b fissa l’origine e conserva ancora le distanze. Secondo: una funzione che fissa l’origine e conserva le distanze conserva le norme, che sono distanze da 0. Allora conserva anche i prodotti scalari, perché ‖x − y‖² = ‖x‖² + ‖y‖² − 2x · y. Da lì, sviluppando ‖T(x + y) − T(x) − T(y)‖², ottieni zero: è lineare.'],
 ['idea', 'La linearità non era fra le ipotesi: esce da sola. Chiedere che le distanze non cambino è molto più forte di quanto sembri.'],
 ['h', 'Riflessione rispetto a un piano qualunque'],
 ['p', 'Il trucco è sempre lo stesso: porta un punto p del piano nell’origine, rifletti, torna indietro. In formula T(v) = a(v − p) + p, quindi b = p − ap.'],
 ['fig', figPiano(), 'Il segmento da v a T(v) è perpendicolare al piano e il suo punto medio sta sul piano.'],
 ['es', 'trovare a e b (costruito)', 'Riflessione rispetto al piano 2x + y + 2z = 9.', [
  ['a = (1/9)·[[1 −4 −8; −4 7 −4; −8 −4 1]]', 'riflessione rispetto al piano parallelo per l’origine'],
  ['p = (4, 1, 0)', '8 + 1 + 0 = 9: sta sul piano'],
  ['ap = (0, −9, −36)/9 = (0, −1, −4)', 'riga per colonna'],
  ['b = p − ap = (4, 2, 4)', 'traslazione'],
  ['metà di b: (2, 1, 2)', 'punto medio fra 0 e T(0)'],
  ['4 + 1 + 4 = 9', 'controllo: sta sul piano']],
  'T(v) = av + (4, 2, 4).'],
 ['p', 'Il controllo con il punto medio usa solo b e costa una riga. Fallo sempre: scopre gli errori di segno.'],
 ['h', 'Mandare un piano in un altro'],
 ['p', 'Un’isometria porta la normale di un piano in un vettore normale al piano immagine. Per costruirne una che manda z = 0 nel piano x + 2y + 2z = 3 procedi così.'],
 ['passi', 'Costruire a e b', [['terza colonna: (1, 2, 2)/3', 'è l’immagine di (0, 0, 1): la normale d’arrivo, ridotta a norma 1'], ['altre due: (2, 1, −2)/3 e (2, −2, 1)/3', 'completano a una base ortonormale'], ['b = (1, 1, 0)', 'l’origine sta in z = 0, quindi b deve stare nel piano d’arrivo: 1 + 2 = 3']]],
 ['p', 'La risposta non è unica: puoi cambiare il verso della normale, ruotare le altre due colonne e scegliere un altro b nel piano.'],
 ['h', 'Quando una rotazione traslata è ancora una rotazione'],
 ['p', 'Ruotare e poi traslare di lato equivale a ruotare attorno a un asse spostato. Traslare lungo l’asse invece dà un movimento a vite, che non lascia fermo nessun punto. Il criterio è l’esistenza di un punto fisso: av + b = v, cioè (I − a)v = b. Per una rotazione dello spazio diversa dall’identità ha soluzione solo se b è perpendicolare all’asse.'],
 ['es', 'asse spostato o vite (costruito)', 'T(x, y, z) = (−y + 2, x, z + k), rotazione di 90° attorno all’asse z più una traslazione.', [
  ['x = −y + 2, y = x', 'prime due equazioni del punto fisso'],
  ['x = y = 1', 'soluzione'],
  ['z = z + k', 'terza: possibile solo se k = 0']],
  'Con k = 0 è la rotazione attorno alla retta verticale per (1, 1, 0). Con k ≠ 0 è un movimento a vite.'],
 ['p', 'Per una retta r per un punto fisso, chiedere T(r) = r significa chiedere che la direzione di r sia un autovettore di a, con autovalore 1 o −1. Attenzione: r va in sé anche se i suoi punti si spostano.'],
 ['err', 'Scrivere la riflessione rispetto a un piano che non passa per l’origine e dimenticare b. Prova sull’origine: se non sta nel piano <b>deve</b> muoversi, quindi b non può essere zero.'],
 ['ricorda', ['T(v) = av + b, con a ortogonale.', 'b = T(0).', 'Riflessione: b = p − ap, p sul piano.', 'Controllo: b/2 sta sul piano.', 'Rotazione traslata: serve un punto fisso.']],
 ['prova', [['Una traslazione con b ≠ 0 ha punti fissi?', 'No: v + b = v darebbe b = 0.'], ['Perché b/2 sta sul piano di riflessione?', 'È il punto medio fra l’origine e la sua immagine b.'], ['T conserva le distanze e T(0) = 0. È lineare?', 'Sì, in Rⁿ con il prodotto standard: è un’isometria lineare.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
