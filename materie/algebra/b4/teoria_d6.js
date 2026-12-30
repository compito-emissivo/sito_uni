/* Teoria del Blocco 4 di algebra · settimana 6 (trasformazioni lineari, struttura delle soluzioni). Fonti: note di D'Adderio p. 33-39, appunti di Edoardo p. 49-54. Regole di scrittura in teoria.js. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, P = T.palla;

function figImmersione() {
 return U.spazio(330, 236, 130, 158, 42, 'La trasformazione da R2 a R3 stende il piano dentro lo spazio, appoggiandolo sulle due colonne.', [2.4, 4.4, 3.2], function (p) { var a = [1.4, 0.2, 1.6], b = [0.2, 2, 0.7], c = function (h, k) { return p(a[0] * h + b[0] * k, a[1] * h + b[1] * k, a[2] * h + b[2] * k); }; return U.area([c(-0.3, -0.85), c(1.35, -0.85), c(1.35, 1.6), c(-0.3, 1.6)], C.ok, 0.16) + U.fr(c(0, 0), c(1, 0), C.p) + U.fr(c(0, 0), c(0, 1), C.s) + U.tx(c(1, 0), -14, 4, 'A(e₁)', { a: 'end', c: C.p, b: 1 }) + U.tx(c(0, 1), 0, -9, 'A(e₂)', { a: 'middle', c: C.s, b: 1 }) + s(318, 226, 'immagine: un piano', { a: 'end', c: C.ok, b: 1 }); });
}
function figPreimm() {
 return T.svg(334, 190, 'Nel dominio rette parallele; ognuna viene schiacciata in un solo punto del codominio.', T.riq(6, 26, 146, 130, { c: C.mu }) + T.riq(190, 26, 138, 130, { c: C.mu })
  + L(16, 138, 142, 75, C.p, 0, 2.6) + L(16, 104, 142, 41, C.s, 0, 2.6) + L(48, 150, 142, 103, C.mu, 1) + L(16, 70, 90, 33, C.mu, 1) + F(154, 84, 188, 84, C.tx) + s(171, 74, 'A', { a: 'middle', b: 1 })
  + L(218, 34, 276, 150, C.ok, 0, 2.6) + P(238, 74, 5, C.s) + P(259, 116, 5, C.p) + P(300, 66, 5, C.d) + s(226, 82, 'b', { a: 'end', c: C.s, b: 1 }) + s(247, 124, '0', { a: 'end', c: C.p, b: 1 }) + s(300, 90, 'q', { a: 'middle', c: C.d, b: 1 })
  + s(79, 18, 'dominio', { a: 'middle' }) + s(259, 18, 'codominio', { a: 'middle' }) + s(6, 180, 'q è fuori dall’immagine: preimmagine vuota', { c: C.d }));
}
function figLineare() {
 var d = function (alt, a, b, n, k) { var o = [36, 132], A = [o[0] + a[0], o[1] - a[1]], B = [o[0] + b[0], o[1] - b[1]], S = [A[0] + b[0], A[1] - b[1]]; return T.svg(190, 170, alt, U.li(A, S, C.mu, 1) + U.li(B, S, C.mu, 1) + U.fr(o, A, C.p) + U.fr(o, B, C.s) + U.fr(o, S, C.ok) + U.tx(A, 8, 18, n[0], { a: 'middle', c: C.p, b: 1 }) + U.tx(B, 0, -8, n[1], { a: 'middle', c: C.s, b: 1 }) + U.tx(S, 0, -8, n[2], { a: 'middle', c: C.ok, b: 1 }) + s(95, 164, k, { a: 'middle' })); };
 return [d('Prima di A: v, w e la loro somma, diagonale del parallelogramma.', [80, 8], [16, 60], ['v', 'w', 'v + w'], 'prima'), d('Dopo A: le immagini formano ancora un parallelogramma e la diagonale va nella diagonale.', [88, 20], [16, 86], ['A(v)', 'A(w)', 'A(v + w)'], 'dopo')];
}
function figOmogenei() {
 var d = function (alt, t, f) { return U.spazio(190, 170, 84, 96, 28, alt, [2, 3.2, 2.7], function (p) { return f(p) + P(84, 96, 4.5, C.tx) + s(95, 164, t, { a: 'middle', b: 1 }); }); };
 var v = function (k, h) { return [0.2 * k + 0.9 * h, 1.3 * k + 0.1 * h, 0.2 * k + 1.2 * h]; };
 return [d('Una sola direzione libera: retta per l’origine.', 'un parametro', function (p) { var q = function (h) { return p.apply(0, v(0, h)); }; return U.li(q(-1.5), q(2.2), C.p, 0, 2.8) + U.fr(q(0), q(1), C.s) + U.tx(q(1), -10, 8, 'v₁', { a: 'end', c: C.s, b: 1 }); }),
  d('Due direzioni libere: piano per l’origine.', 'due parametri', function (p) { var q = function (k, h) { return p.apply(0, v(k, h)); }; return U.area([q(-1.4, -1.2), q(1.7, -1.2), q(1.7, 1.7), q(-1.4, 1.7)], C.p, 0.18) + U.fr(q(0, 0), q(1, 0), C.s) + U.fr(q(0, 0), q(0, 1), C.ok) + U.tx(q(1, 0), -10, 18, 'v₁', { c: C.s, b: 1 }) + U.tx(q(0, 1), -8, 4, 'v₂', { a: 'end', c: C.ok, b: 1 }); })];
}
function figTraslato() {
 var o = [96, 140], v = [64, -22], a = [o[0] + 34, o[1] - 78], q = function (b, k) { return [b[0] + v[0] * k, b[1] + v[1] * k]; };
 return T.svg(330, 210, 'W0 passa per l’origine, W è la stessa retta spostata di p.', U.li(q(o, -1.2), q(o, 2.6), C.p, 0, 2.6) + U.li(q(a, -1.5), q(a, 1.6), C.s, 0, 2.6) + U.fr(o, a, C.ok) + U.fr(q(o, 1.5), q(a, 1.5), C.ok, 1) + U.fr(o, q(o, 1), C.d) + P(o[0], o[1], 5, C.tx) + P(a[0], a[1], 5, C.s) + s(o[0] - 2, o[1] + 22, '0', { b: 1, a: 'middle' }) + s(106, 100, 'p', { b: 1, c: C.ok, a: 'end' }) + s(162, 138, 'v', { b: 1, c: C.d, a: 'middle' }) + s(270, 88, 'W₀', { b: 1, c: C.p }) + s(196, 22, 'W = p + W₀', { b: 1, c: C.s, a: 'end' }) + s(20, 200, 'stessa direzione, partenza diversa', {}));
}

SITO.teoria('algebra', 'b4', U.V({
'd6': { filo: 'Le due facce della matrice si incontrano: risolvere ax = b significa chiedere quali vettori la macchina manda in b. Siccome la macchina rispetta somme e multipli, le soluzioni non sono mai sparse a caso: formano un punto, una retta, un piano, e così via. Quelle dell’omogeneo passano per l’origine, le altre sono la stessa figura spostata.' },

'd6-1': { domanda: 'Come si scrive una rotazione dello spazio, e che senso ha andare da R² a R³?', pezzi: [
 ['p', 'La regola delle colonne non dipende dal numero di dimensioni. Per costruire la matrice chiedi: dove finisce ciascun vettore della base canonica? Metti le risposte in colonna, nell’ordine.'],
 ['f', 'a ∈ M<sub>s×t</sub>(R) dà A : R<sup>t</sup> → R<sup>s</sup>', [['t', 'colonne = componenti in <b>entrata</b>'], ['s', 'righe = componenti in <b>uscita</b>'], ['colonna j', 'A(e<sub>j</sub>), un vettore di R<sup>s</sup>']]],
 ['p', 'La taglia si legge al contrario rispetto alla freccia: una 3 × 2 va <b>da R² a R³</b>. Viene dal prodotto av: v deve avere tante componenti quante le colonne.'],
 ['h', 'Dentro R³'],
 ['ul', ['L’<b>identità</b> ha 1 sulla diagonale e 0 altrove: ogni punto resta fermo.', 'Le <b>diagonali</b> danno un fattore a ciascun asse, come nel piano.', 'Le <b>permutazioni</b> riordinano le componenti: ogni riga ha un solo 1, nella posizione della componente da prendere, e ogni colonna pure.', 'Le <b>rotazioni</b> intorno a un asse coordinato lasciano fermo quell’asse e ruotano il piano degli altri due.']],
 ['f', '[[1 0 0; 0 cos_θ −sin_θ; 0 sin_θ cos_θ]]', [['prima colonna', 'e₁ fermo: l’asse di rotazione è x'], ['blocco 2 × 2', 'la rotazione del piano applicata a (y, z)'], ['verso', 'per θ = 90° manda e₂ in e₃']]],
 ['p', 'Per l’asse z sposti il blocco sulle prime due righe e colonne. Per l’asse y c’è una trappola: l’ordine ciclico è x → y → z → x, quindi la rotazione di 90° manda e₃ in e₁ e perciò e₁ in −e₃. Il segno meno finisce in basso.'],
 ['es', 'rotazione di 90° intorno a y (costruito)', 'Scrivi la matrice con le colonne e trova l’immagine di (2, 5, 1).', [
  ['A(e₁) = (0, 0, −1)', 'e₁ va in −e₃'],
  ['A(e₂) = (0, 1, 0)', 'e₂ è sull’asse: fermo'],
  ['A(e₃) = (1, 0, 0)', 'e₃ va in e₁'],
  ['a = [[0 0 1; 0 1 0; −1 0 0]]', 'le tre immagini in colonna'],
  ['av = (1, 5, −2)', 'righe per v = (2, 5, 1)']],
  'A(2, 5, 1) = (1, 5, −2). Controllo: la y non cambia e la lunghezza al quadrato resta 4 + 25 + 1 = 30.'],
 ['h', 'Fra spazi diversi'],
 ['p', 'Una matrice 3 × 2 prende un punto del piano e lo mette nello spazio. L’immagine, cioè l’insieme dei punti raggiunti, è formata da tutte le combinazioni delle due colonne: se non sono allineate è un <b>piano per l’origine</b>. Tutto R³ non lo raggiungi mai, hai solo due dosi da scegliere.'],
 ['fig', figImmersione(), 'Da R² a R³: il piano di partenza viene steso dentro lo spazio, lungo le due colonne della matrice.'],
 ['p', 'Una 2 × 3 fa l’opposto: da tre numeri ne ricava due. La più semplice è l’ombra a mezzogiorno, (x, y, z) ↦ (x, y). Qui punti diversi finiscono nello stesso posto: tutti quelli della stessa verticale.'],
 ['es', 'dalle immagini alla matrice (costruito)', 'A : R² → R³ manda e₁ in (1, 0, 1) ed e₂ in (2, 1, −1). Trova A(3, −2) e la formula generale.', [
  ['a = [[1 2; 0 1; 1 −1]]', 'colonne = immagini, taglia 3 × 2'],
  ['3(1, 0, 1) − 2(2, 1, −1)', 'dosi 3 e −2'],
  ['(3 − 4, 0 − 2, 3 + 2)', 'componente per componente'],
  ['A(x, y) = (x + 2y, y, x − y)', 'la formula si legge per righe']],
  'A(3, −2) = (−1, −2, 5). La formula con x = 3 e y = −2 dà gli stessi tre numeri.'],
 ['idea', 'Dalle colonne sai dove vanno i vettori della base. Dalle righe leggi la formula. Sono due modi di guardare la stessa tabella, usa quello che serve.'],
 ['err', 'Dire che una matrice 2 × 3 va da R² a R³. Il numero delle colonne è l’entrata: va da R³ a R². Altro errore: scrivere le immagini in riga. In quel caso ottieni un’altra trasformazione.'],
 ['ricorda', ['s × t significa da R<sup>t</sup> a R<sup>s</sup>.', 'Colonna j = immagine di e<sub>j</sub>.', 'Rotazione intorno a un asse: quell’asse fermo, blocco di rotazione sugli altri due.', 'Per l’asse y il meno sta in basso: e₃ va in e₁, e₁ in −e₃.', 'Da R² a R³ l’immagine non riempie mai lo spazio.']],
 ['prova', [['Scrivi la matrice di (x, y, z) ↦ (z, x, y).', '[[0 0 1; 1 0 0; 0 1 0]]: ogni riga ha l’1 sulla componente che prende.'], ['Quale matrice rappresenta (x, y, z) ↦ x + y + z?', 'La matrice 1 × 3 di riga (1, 1, 1): da R³ a R.'], ['Le colonne di una 3 × 2 sono (1, 2, 0) e (2, 4, 0). Com’è l’immagine?', 'Una retta: le colonne sono allineate, le combinazioni sono tutti i multipli di (1, 2, 0).']]]
] },

'd6-2': { domanda: 'Che cosa cambia se, invece di «risolvere», ti chiedi chi finisce in b?', pezzi: [
 ['p', 'Il sistema ax = b si può leggere con la funzione A(x) = ax. Risolverlo significa trovare tutti i punti del dominio che A manda in b: la <b>preimmagine</b> di b, già incontrata nel Blocco 1.'],
 ['f', 'W = {v ∈ R<sup>t</sup> | av = b} = A⁻¹(b)', [['W ⊆ R<sup>t</sup>', 'l’insieme delle soluzioni: sta nel <b>dominio</b>'], ['b ∈ R<sup>s</sup>', 'il bersaglio: sta nel <b>codominio</b>'], ['A⁻¹(b)', 'un insieme, non un numero né un’operazione']]],
 ['idea', 'Risolvere un sistema è guardare un bersaglio e chiedere: da dove posso essere partito per arrivare qui?'],
 ['h', 'Due domande separate'],
 ['ul', ['<b>Esistono soluzioni?</b> Riguarda l’arrivo: b sta nell’immagine di A, cioè è una combinazione delle colonne?', '<b>Quante sono?</b> Riguarda la partenza: A schiaccia insieme punti diversi?']],
 ['tab', ['Se A è…', 'allora ax = b ha…'], [['suriettiva', 'almeno una soluzione per ogni b'], ['iniettiva', 'al massimo una soluzione per ogni b'], ['biettiva', 'esattamente una soluzione per ogni b']]],
 ['es', 'una matrice che schiaccia (costruito)', 'Con a = [[1 −2; −2 4]] trova le preimmagini di (3, −6), di (0, 0) e di (3, 0).', [
  ['A(x, y) = (x − 2y, −2x + 4y)', 'righe per (x, y)'],
  ['A(x, y) = (x − 2y)(1, −2)', 'la seconda componente è sempre −2 volte la prima: l’immagine è la retta dei multipli di (1, −2)'],
  ['b = (3, −6): x − 2y = 3', '(3, −6) è il triplo di (1, −2): sta nell’immagine'],
  ['b = (0, 0): x − 2y = 0', 'la retta parallela per l’origine'],
  ['b = (3, 0): impossibile', 'non è un multiplo di (1, −2): servirebbero insieme x − 2y = 3 e x − 2y = 0']],
  'Le preimmagini sono la retta (3, 0) + t(2, 1), la retta t(2, 1) e l’insieme vuoto.'],
 ['fig', figPreimm(), 'Il dominio è affettato in rette parallele. Ciascuna finisce in un solo punto della retta immagine: b ha per preimmagine una retta, q nessun punto.'],
 ['p', 'Questa immagine è il punto centrale del blocco. Le soluzioni al variare di b sono <b>fette parallele</b> del dominio. Cambiando il termine noto passi da una fetta all’altra, oppure esci dall’immagine e non trovi più niente. La forma della fetta dipende solo da a.'],
 ['h', 'Il simbolo A⁻¹ inganna'],
 ['p', 'Scrivere A⁻¹(b) non vuol dire che A abbia una funzione inversa. La preimmagine esiste sempre, al massimo è vuota. L’inversa esiste solo se A è biettiva, e allora ogni preimmagine contiene un solo punto. Nell’esempio la preimmagine di (3, −6) è una retta intera: nessuna funzione inversa potrebbe scegliere un solo punto.'],
 ['h', 'Dove vivono le cose'],
 ['p', 'Con a di taglia 2 × 3, W è un sottoinsieme di R³ e b un punto di R². Tenere separati i due spazi evita parecchi errori, anche quando hanno lo stesso numero di coordinate, come nell’esempio: le soluzioni si disegnano nel dominio, b nel codominio.'],
 ['p', 'Puoi anche rileggere l’equazione di un piano. Da sola, x + y − z = 2 è la preimmagine di 2 tramite A(x, y, z) = x + y − z, che va da R³ a R. Al variare del numero 2 ottieni tutti i piani paralleli a quello: di nuovo fette parallele.'],
 ['err', 'Decidere la compatibilità contando le incognite. Che b sia raggiungibile dipende dalle colonne di a. Altro errore: dire che la soluzione è «un punto di R²» perché b ha due coordinate. Quante coordinate ha la soluzione lo dicono le colonne, non le righe.'],
 ['ricorda', ['Soluzioni di ax = b = preimmagine di b tramite A.', 'W sta nel dominio R<sup>t</sup>, b nel codominio R<sup>s</sup>.', 'Esistenza: b è nell’immagine. Unicità: A non schiaccia.', 'A⁻¹(b) è un insieme e non richiede che A sia invertibile.', 'Cambiando b ottieni fette parallele del dominio, oppure il vuoto.']],
 ['prova', [['A è la proiezione (x, y, z) ↦ (x, y). Qual è A⁻¹(1, 4)?', 'La retta verticale dei punti (1, 4, t).'], ['a ha taglia 3 × 2. Il sistema ax = b può essere compatibile per ogni b?', 'No: l’immagine è al massimo un piano dentro R³, quindi qualche b resta fuori.'], ['Se A⁻¹(b) contiene un solo punto per un certo b, può contenerne infiniti per un altro b?', 'No: le fette non vuote hanno tutte la stessa forma. Per altri b può però essere vuota.']]]
] },

'd6-3': { domanda: 'Che cosa rende «lineare» una trasformazione, e perché è una proprietà così comoda?', pezzi: [
 ['p', 'Una trasformazione lineare rispetta le due operazioni sui vettori. Trasformare e poi sommare dà lo stesso risultato che sommare e poi trasformare. Lo stesso per i multipli.'],
 ['f', 'A(v + w) = A(v) + A(w)<br>A(λv) = λA(v)', [['v, w ∈ R<sup>t</sup>', 'vettori qualsiasi del dominio'], ['λ ∈ R', 'uno scalare qualsiasi'], ['A(v) + A(w)', 'questa somma si fa nel codominio R<sup>s</sup>']]],
 ['fig', figLineare(), 'Il parallelogramma di v e w diventa quello di A(v) e A(w), e la diagonale va nella diagonale. La forma può cambiare, le relazioni restano.'],
 ['h', 'Perché vale per A(v) = av'],
 ['p', 'Basta guardare la componente i. Ogni a<sub>ij</sub> moltiplica una somma, e nei numeri reali vale la proprietà distributiva:'],
 ['passi', 'La componente i di a(v + w)', [
  ['a<sub>i1</sub>(v₁ + w₁) + … + a<sub>it</sub>(v<sub>t</sub> + w<sub>t</sub>)', 'riga i per il vettore v + w'],
  ['a<sub>i1</sub>v₁ + a<sub>i1</sub>w₁ + … + a<sub>it</sub>v<sub>t</sub> + a<sub>it</sub>w<sub>t</sub>', 'distributiva'],
  ['(a<sub>i1</sub>v₁ + … + a<sub>it</sub>v<sub>t</sub>)<br>+ (a<sub>i1</sub>w₁ + … + a<sub>it</sub>w<sub>t</sub>)', 'raggruppi i termini con v e quelli con w'],
  ['componente i di av + aw', 'vale per ogni i, quindi per tutto il vettore']]],
 ['p', 'Per λv è ancora più rapido: λ compare in ogni addendo e si raccoglie.'],
 ['h', 'Che cosa ne ricavi'],
 ['f', 'A(λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub>)<br>= λ₁A(v₁) + … + λ<sub>k</sub>A(v<sub>k</sub>)', [['v₁, …, v<sub>k</sub>', 'qui sono vettori di R<sup>t</sup>, non componenti'], ['λ₁, …, λ<sub>k</sub>', 'scalari']]],
 ['ul', ['<b>A(0) = 0</b>: scrivi il vettore nullo come 0v e porta fuori lo zero.', '<b>A(−v) = −A(v)</b>: è il caso λ = −1.', 'Le rette vanno in rette, o si schiacciano in un punto: w + λv va in A(w) + λA(v).']],
 ['idea', 'Se conosci A su pochi vettori giusti, la conosci dappertutto. Una funzione qualunque va descritta punto per punto, una lineare no: è qui il guadagno.'],
 ['es', 'due valori bastano (costruito)', 'A : R² → R² è lineare, A(1, 1) = (3, 1) e A(1, −1) = (1, 5). Trova A(5, 1), senza cercare prima la matrice.', [
  ['(5, 1) = α(1, 1) + β(1, −1)', 'cerchi le dosi'],
  ['α + β = 5, α − β = 1', 'un sistemino: α = 3, β = 2'],
  ['A(5, 1) = 3A(1, 1) + 2A(1, −1)', 'linearità'],
  ['3(3, 1) + 2(1, 5) = (9 + 2, 3 + 10)', 'sostituisci i valori noti']],
  'A(5, 1) = (11, 13). Conoscere A solo su (1, 1) e (2, 2) non sarebbe bastato: sono allineati.'],
 ['h', 'Riconoscere una funzione non lineare'],
 ['p', 'Per dire di <b>no</b> basta un controesempio. Per dire di <b>sì</b> serve una dimostrazione valida per ogni v, w, λ, oppure scrivere la matrice.'],
 ['tab', ['Funzione', 'Lineare?', 'Perché'], [['(x, y) ↦ (x + 1, y)', 'no', 'manda 0 in (1, 0)'], ['(x, y) ↦ xy', 'no', 'raddoppi v e il valore si moltiplica per 4'], ['x ↦ |x|', 'no', 'il valore di −1 non è l’opposto del valore di 1'], ['(x, y) ↦ 3x − y', 'sì', 'è la matrice di riga (3, −1)']]],
 ['p', 'Il controllo A(0) = 0 è il primo da fare, ma funziona in una sola direzione: se fallisce la funzione non è lineare, se riesce non hai ancora dimostrato niente. Nella tabella |x| e xy valgono 0 in 0 e non sono lineari.'],
 ['p', 'Vale anche il viceversa: ogni funzione da R<sup>t</sup> a R<sup>s</sup> che rispetta le due proprietà è della forma av. Infatti v = v₁e₁ + … + v<sub>t</sub>e<sub>t</sub>, e per linearità A(v) è la combinazione dei vettori A(e<sub>j</sub>) con dosi v<sub>j</sub>. Cioè il prodotto per la matrice che ha gli A(e<sub>j</sub>) in colonna.'],
 ['err', 'Chiamare lineare x ↦ 5x − 2 perché «il grafico è una retta». Qui lineare richiede che la retta passi per l’origine; quella è una funzione <b>affine</b>, cioè lineare più una costante.'],
 ['ricorda', ['Lineare: rispetta somme e multipli.', 'av è sempre lineare, per la proprietà distributiva.', 'Conseguenze: A(0) = 0, A(−v) = −A(v), combinazioni in combinazioni.', 'A(0) ≠ 0 esclude la linearità; A(0) = 0 non la garantisce.', 'Le immagini di e₁, …, e<sub>t</sub> determinano tutta la trasformazione.']],
 ['prova', [['A lineare e A(v) = (2, −1). Quanto vale A(−3v)?', 'È −3 volte (2, −1), cioè (−6, 3).'], ['La funzione (x, y) ↦ (x², y) è lineare?', 'No: (2, 0) va in (4, 0), mentre il doppio dell’immagine di (1, 0) è (2, 0).'], ['A(v) = 0 e A(w) = 0. Che cosa sai di A(4v − 7w)?', 'È il vettore nullo: 4 volte 0 meno 7 volte 0. È l’idea che regge tutta la prossima unità.']]]
] },

'd6-4': { domanda: 'Se i termini noti sono tutti zero, che forma può avere l’insieme delle soluzioni?', pezzi: [
 ['p', 'Un sistema è <b>omogeneo</b> quando tutti i termini noti sono nulli. Parte avvantaggiato: il vettore 0 lo risolve sempre, quindi non è mai impossibile. L’unica domanda è se ci sono <b>altre</b> soluzioni.'],
 ['f', 'W₀ := {x ∈ R<sup>t</sup> | ax = 0}', [['W₀', 'l’insieme delle soluzioni dell’omogeneo'], ['ax = 0', 'qui 0 è il vettore nullo di R<sup>s</sup>'], ['0 ∈ W₀', 'sempre: qui 0 è il vettore nullo di R<sup>t</sup>']]],
 ['h', 'Le soluzioni si possono combinare'],
 ['f', 'x, y ∈ W₀ ⟹ λx + µy ∈ W₀', [['x, y', 'due soluzioni, vettori di R<sup>t</sup>'], ['λ, µ ∈ R', 'qualsiasi']]],
 ['passi', 'Perché', [
  ['A(λx + µy) = λA(x) + µA(y)', 'linearità di A'],
  ['= λ0 + µ0', 'x e y sono soluzioni'],
  ['= 0', 'quindi anche la combinazione è soluzione']]],
 ['p', 'Una <b>combinazione lineare</b> di v₁, …, v<sub>k</sub> è un vettore λ₁v₁ + … + λ<sub>k</sub>v<sub>k</sub>: prendi i vettori, dai a ciascuno una dose, sommi.'],
 ['idea', 'Da una soluzione non nulla ottieni tutta la sua retta per l’origine. Se ne trovi un’altra fuori da quella retta, ottieni tutto il piano che le contiene. W₀ è sempre un punto, una retta, un piano, uno spazio più grande, e passa sempre per l’origine.'],
 ['fig', figOmogenei(), 'Con un parametro W₀ è una retta per 0; con due, un piano per 0. Se non ci sono parametri resta solo il punto 0.'],
 ['h', 'Trovare i vettori con Gauss'],
 ['p', 'Riduci la sola matrice dei coefficienti: la colonna degli zeri resta di zeri qualunque mossa tu faccia, quindi puoi non scriverla. Poi un parametro per ogni colonna senza pivot e un vettore per ogni parametro.'],
 ['es', 'due equazioni, quattro incognite (costruito)', 'Risolvi x₁ − 3x₂ + x₃ + 2x₄ = 0, 2x₁ − 6x₂ + x₃ + 5x₄ = 0.', [
  ['[[1 −3 1 2; 2 −6 1 5]]', 'solo i coefficienti'],
  ['[[1 −3 1 2; 0 0 −1 1]]', 'R₂ ← R₂ − 2R₁'],
  ['[[1 −3 0 3; 0 0 1 −1]]', 'R₁ ← R₁ + R₂, poi R₂ ← −R₂: è ridotta'],
  ['x₂ = λ, x₄ = µ', 'le colonne senza pivot'],
  ['x₁ = 3λ − 3µ, x₃ = µ', 'dalle due righe, cambiando segno'],
  ['λ(3, 1, 0, 0) + µ(−3, 0, 1, 1)', 'separi i due parametri']],
  'W₀ è formato da tutte le combinazioni di v₁ = (3, 1, 0, 0) e v₂ = (−3, 0, 1, 1). Controllo sulla seconda equazione: 2·3 − 6·1 = 0 e 2·(−3) + 1 + 5 = 0.'],
 ['p', 'Un metodo ancora più veloce per trovare i vettori: metti una libera uguale a 1 e le altre a 0, e ricava le incognite con pivot. Con x₂ = 1, x₄ = 0 trovi v₁; con x₂ = 0, x₄ = 1 trovi v₂.'],
 ['h', 'Quando ci sono soluzioni non nulle'],
 ['p', 'Quando c’è almeno una variabile libera, cioè quando i pivot sono meno delle incognite. In particolare: <b>più incognite che equazioni ⟹ soluzioni non nulle</b>, perché i pivot sono al massimo uno per riga. L’inverso non vale: anche con molte equazioni possono restare libere, se le equazioni si ripetono.'],
 ['p', 'Letto con le colonne, ax = 0 chiede quali dosi delle colonne di a si annullano a vicenda. Se l’unico modo è usare dosi tutte zero, nel prossimo blocco si dirà che le colonne sono linearmente indipendenti.'],
 ['err', 'Scrivere «il sistema omogeneo ha soluzione nulla, quindi non ha soluzioni». Il vettore nullo è una soluzione a tutti gli effetti. Altro errore: usare la proprietà delle combinazioni con un sistema <b>non</b> omogeneo: se ax = b e ay = b, la somma dà a(x + y) = 2b, che è diverso da b quando b ≠ 0.'],
 ['ricorda', ['Omogeneo: sempre compatibile, 0 è soluzione.', 'Combinazioni di soluzioni sono soluzioni: segue dalla linearità.', 'W₀ passa per l’origine: punto, retta, piano, e così via.', 'Un vettore per ogni colonna senza pivot.', 'Più incognite che equazioni: ci sono soluzioni non nulle.']],
 ['prova', [['(1, 2, 3) risolve un sistema omogeneo. Anche (−2, −4, −6)?', 'Sì: è il multiplo con λ = −2.'], ['Un omogeneo ha 5 equazioni in 3 incognite e 3 pivot. Soluzioni?', 'Solo il vettore nullo: 3 − 3 = 0 variabili libere.'], ['Può W₀ essere una retta che non passa per l’origine?', 'No: 0 è sempre soluzione, quindi l’origine sta in W₀.']]]
] },

'd6-5': { domanda: 'Se hai già trovato una soluzione, quanto lavoro resta per trovarle tutte?', pezzi: [
 ['p', 'Resta da risolvere il sistema omogeneo associato, cioè lo stesso sistema con zeri al posto dei termini noti. Poi sposti tutto di quella soluzione.'],
 ['f', 'W = p + W₀ = {p + w | w ∈ W₀}', [['W', 'tutte le soluzioni di ax = b'], ['p', '<b>una</b> soluzione di ax = b, detta particolare: ap = b'], ['W₀', 'tutte le soluzioni di ax = 0'], ['ipotesi', 'il sistema è compatibile, altrimenti p non esiste']]],
 ['fig', figTraslato(), 'W₀ passa per l’origine. Aggiungendo p a ogni suo punto ottieni W, parallelo a W₀.'],
 ['idea', 'Per arrivare in b ti serve un modo qualunque, p. Poi puoi aggiungere ogni spostamento che A non vede, cioè che manda in 0: il risultato resta b.'],
 ['h', 'La dimostrazione, nei due versi'],
 ['p', 'Per dire che due insiemi sono uguali si controlla che ciascuno stia dentro l’altro.'],
 ['passi', 'W = p + W₀', [
  ['a(p + w) = ap + aw = b + 0 = b', 'se w ∈ W₀, allora p + w è soluzione: tutto p + W₀ sta in W'],
  ['a(q − p) = aq − ap = b − b = 0', 'viceversa, se q è una soluzione qualsiasi, la differenza q − p sta in W₀'],
  ['q = p + (q − p)', 'quindi q è p più un elemento di W₀: tutto W sta in p + W₀']]],
 ['p', 'Il secondo passaggio merita attenzione: la <b>differenza</b> di due soluzioni risolve l’omogeneo. Per questo le direzioni della soluzione, sostituite nelle equazioni, devono dare zero.'],
 ['es', 'la stessa matrice, con i termini noti (costruito)', 'Risolvi x₁ − 3x₂ + x₃ + 2x₄ = 4, 2x₁ − 6x₂ + x₃ + 5x₄ = 7, sapendo che l’omogeneo ha soluzioni λ(3, 1, 0, 0) + µ(−3, 0, 1, 1).', [
  ['x₂ = 0, x₄ = 0', 'cerchi una sola soluzione: metti a zero le libere'],
  ['x₁ + x₃ = 4, 2x₁ + x₃ = 7', 'restano due equazioni'],
  ['x₁ = 3, x₃ = 1', 'sottrai la prima dalla seconda, poi sostituisci'],
  ['p = (3, 0, 1, 0)', 'controllo: 3 + 1 = 4 e 6 + 1 = 7'],
  ['W = p + W₀', 'non serve altro']],
  '(3, 0, 1, 0) + λ(3, 1, 0, 0) + µ(−3, 0, 1, 1). Con λ = 1, µ = 0 hai (6, 1, 1, 0), un’altra soluzione: 6 − 3 + 1 = 4 e 12 − 6 + 1 = 7.'],
 ['h', 'La soluzione particolare non è speciale'],
 ['p', 'Al posto di p puoi usare qualunque altra soluzione, per esempio p′ = (6, 1, 1, 0). L’insieme W è lo stesso, cambia il punto da cui parti a descriverlo. Se la tua risposta ha un punto diverso da quello del libro, controlla due cose: che i vettori delle direzioni descrivano lo stesso W₀, e che la differenza dei due punti stia in W₀. Qui p′ − p = (3, 1, 0, 0), che è proprio il primo dei due vettori: tutto a posto.'],
 ['h', 'Che cosa ne segue'],
 ['ul', ['Tutti i sistemi compatibili con la stessa matrice a hanno soluzioni della <b>stessa forma</b>: sono i traslati di W₀, le fette parallele viste prima.', 'Un sistema compatibile ha una sola soluzione esattamente quando W₀ = {0}.', 'Se b ≠ 0 l’origine non sta in W, perché A la manda in 0 e non in b.']],
 ['p', 'Un insieme come W₀ si chiama <b>sottospazio lineare</b>; un suo traslato si chiama <b>sottospazio affine</b>. Rette e piani dello spazio sono gli esempi che conosci: lineari se passano per l’origine, affini in generale.'],
 ['p', 'Se un esercizio dà più termini noti con la stessa matrice, riduci una volta sola: scrivi le colonne b, b′, … una accanto all’altra dopo la barra. W₀ lo trovi una volta, poi ti basta un punto per ciascun sistema.'],
 ['err', 'Usare W = p + W₀ senza aver controllato che il sistema sia compatibile. Se non esiste nessun p, W è vuoto e non è il traslato di niente. Altro errore: aggiungere un parametro davanti a p. Il punto ha dose 1, fissa: λp non è soluzione se λ ≠ 1 e b ≠ 0.'],
 ['ricorda', ['W = p + W₀: una soluzione più tutte quelle dell’omogeneo.', 'Differenza di due soluzioni: risolve l’omogeneo.', 'p si trova in fretta mettendo a zero le libere.', 'p può cambiare, W no.', 'Soluzione unica quando W₀ = {0}, se il sistema è compatibile.']],
 ['prova', [['(1, 0, 2) e (4, 1, 2) risolvono ax = b. Trova una soluzione non nulla di ax = 0.', 'La differenza (3, 1, 0), o un suo multiplo non nullo.'], ['W₀ è una retta. Il sistema ax = b può avere una sola soluzione?', 'No: o è impossibile, o W è una retta parallela, con infinite soluzioni.'], ['Due soluzioni p e q di ax = b, con b ≠ 0. La loro media è soluzione?', 'Sì: metà di ap + aq è metà di 2b, cioè b. La somma p + q invece no: dà 2b.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
