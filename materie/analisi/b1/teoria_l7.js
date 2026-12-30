/* Teoria del Blocco 1 di Analisi, seconda parte · lezioni 7-9 della prof.ssa Ghisi (binomiali, numeri reali, estremi superiore e inferiore).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b1_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis;
function figContoDoppio() {
 var P = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'], h = ''; P.forEach(function (p, i) { h += T.riq(12 + (i % 3) * 54, 30 + Math.floor(i / 3) * 40, 46, 28, { c: C.p, f: C.p, op: 0.15 }) + s(35 + (i % 3) * 54, 49 + Math.floor(i / 3) * 40, p.split('').join(' '), { a: 'middle', g: 13.5 }); });
 return T.svg(330, 128, 'Sei file ordinate di a, b, c che corrispondono allo stesso sottoinsieme.', h + F(182, 66, 222, 66, C.ok) + T.riq(228, 48, 92, 36, { c: C.ok, f: C.ok, op: 0.2 }) + s(274, 71, '{a, b, c}', { a: 'middle', b: 1 }) + s(90, 18, '3! = 6 file', { a: 'middle', c: C.p, b: 1 }) + s(274, 38, '1 insieme', { a: 'middle', c: C.ok, b: 1 }) + s(165, 122, 'per questo si divide per k!', { a: 'middle' }));
}
function figTartaglia() {
 var R = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]], h = '', q = function (n, k) { return [165 + (k - n / 2) * 46, 22 + n * 34]; }, a = q(4, 1), b = q(4, 2), c = q(5, 2);
 h += F(a[0] + 5, a[1] + 9, c[0] - 6, c[1] - 11, C.ok) + F(b[0] - 5, b[1] + 9, c[0] + 6, c[1] - 11, C.ok); R.forEach(function (r, n) { r.forEach(function (v, k) { var p = q(n, k), v5 = n === 5 && k === 2 || n === 4 && (k === 1 || k === 2); h += s(p[0], p[1] + 5, '' + v, { a: 'middle', b: v5, c: v5 ? C.ok : C.tx, g: 15 }); }); h += s(4, 27 + n * 34, 'n = ' + n, { c: C.mu, g: 13 }); });
 return T.svg(330, 214, 'Triangolo di Tartaglia fino alla riga 5: il 10 è somma del 4 e del 6 che gli stanno sopra.', h);
}
function figScatole() {
 var q = function (x, y, w, h, t, c, d) { return T.riq(x, y, w, h, { c: c, f: c, op: 0.08, r: 14 }) + s(x + 12, y + 22, t, { b: 1, c: c, g: 16 }) + s(x + 36, y + 22, d, { g: 13 }); };
 return T.svg(330, 212, 'Insiemi numerici uno dentro l’altro: naturali, interi, razionali, reali.', q(6, 6, 318, 200, 'ℝ', C.p, '+ continuità: √2, π, …') + q(24, 48, 282, 148, 'ℚ', C.s, '+ inverso: 1/2, −3/4, …') + q(42, 90, 246, 96, 'ℤ', C.ok, '+ opposto: −1, −2, …') + q(60, 130, 210, 46, 'ℕ', C.d, '0, 1, 2, 3, …'));
}
function figSeparatore() {
 return [D.retta({ w: 330, h: 96, y: 58, alt: 'A fatto di quattro punti a sinistra di B: tutti i numeri da 10 a 11 separano.', x: [0, 19], tacche: [[1, '1'], [4, '4'], [6, '6'], [10, '10'], [15, '15'], [18, '18']], tratti: [[10, 11, C.ok]], punti: [[1, C.p], [4, C.p], [6, C.p, 'A'], [10, C.p], [11, C.s], [15, C.s, 'B'], [18, C.s]], testi: [[10.5, 32, 'separatori', { c: C.ok, b: 1 }]] }),
  D.retta({ w: 330, h: 96, y: 58, alt: 'A uguale a intervallo da 0 a 1 e B da 1 a 3: unico separatore 1.', x: [-0.4, 3.4], tacche: [[0, '0'], [1, '1'], [3, '3']], tratti: [[0, 1, C.p, 'A', 0, 1], [1, 3, C.s, 'B', 1, 1]], punti: [[1, C.ok]], testi: [[1, 32, 'c = 1', { c: C.ok, b: 1 }]] })];
}
function figBuco() {
 return D.retta({ w: 330, h: 118, y: 66, alt: 'Razionali con quadrato minore di 2 e maggiore di 2: fra i due gruppi resta il buco di radice di 2.', x: [1, 1.8], tacche: [[1, '1'], [1.4, '1,4'], [1.5, '1,5', C.tx], [1.8, '1,8']], tratti: [[1, 1.406, C.p, 'q² < 2'], [1.423, 1.8, C.s, 'q² > 2']], punti: [[1.4142, C.d, '', 1]], testi: [[1.4142, 26, '√2', { c: C.d, b: 1, g: 15 }], [1.4, 110, 'in ℚ qui non c’è nessun numero', {}]] });
}
function figMagg() {
 return D.retta({ w: 330, h: 112, y: 62, alt: 'Intervallo da 1 compreso a 3 escluso, con i minoranti a sinistra e i maggioranti a destra.', x: [-1.2, 5.2], tacche: [[1, '1'], [3, '3']], tratti: [[-1.2, 1, C.ok, 'minoranti'], [3, 5.2, C.s, 'maggioranti'], [1, 3, C.p, 'A', 1, 0]], testi: [[2, 106, '3 è maggiorante ma non sta in A', {}]] });
}
function figEps() {
 return D.retta({ w: 330, h: 128, y: 74, alt: 'Insieme A con estremo superiore L: per ogni epsilon c’è un elemento di A fra L meno epsilon e L.', x: [0, 10], tacche: [[6, 'L − ε'], [8, 'L']], tratti: [[6, 8, C.ok]], punti: [[1, C.p], [2.6, C.p], [3.9, C.p], [5, C.p], [5.9, C.p], [6.6, C.p, 'a'], [7.1, C.p], [7.5, C.p], [7.8, C.p]], testi: [[8.6, 34, 'niente A qui', { g: 13, c: C.d }], [5, 122, 'qualunque ε scegli, nel pezzo verde c’è un a', {}]] });
}

SITO.teoria('analisi', 'b1', {
'l7': { filo: 'Quanti gruppi di 3 persone si possono fare con 10 amici? E che cosa c’entra con (a + b)^10? È lo stesso numero. La lezione 7 costruisce i coefficienti binomiali contando, e poi li ritrova nelle potenze. Serviranno negli sviluppi di Taylor di (1 + x)^α.' },
'l8': { filo: 'Fin qui hai usato i numeri reali senza chiederti che cosa siano. La lezione 8 lo dice: sono un insieme con certe regole di calcolo, che hanno anche i razionali, più <b>una</b> proprietà in più. Quella proprietà, la continuità, è il motivo per cui esistono i limiti, gli estremi superiori e gli zeri delle funzioni.' },
'l9': { filo: 'Il massimo di un insieme può mancare anche quando l’insieme è limitato: pensa a [0, 1[. L’estremo superiore è il suo sostituto, e quello <b>c’è sempre</b>. È il primo vero oggetto di Analisi e la sua descrizione con ε è la prova generale della definizione di limite.' },

'l7-1': { domanda: 'Con 10 amici, quanti gruppi di 3 puoi formare?', pezzi: [
 ['p', 'Primo tentativo: 10 scelte per il primo, 9 per il secondo, 8 per il terzo, totale 720. Ma così hai contato <b>file</b>, non gruppi: Anna-Bea-Carlo e Carlo-Anna-Bea sono due file e lo stesso gruppo. Ogni gruppo è stato contato 3! = 6 volte. Risposta: 720/6 = 120.'],
 ['fig', figContoDoppio(), 'Le stesse tre lettere danno 6 file diverse e un solo sottoinsieme.'],
 ['h', 'Il coefficiente binomiale'],
 ['passi', 'Contare i sottoinsiemi di k elementi in un insieme di n', [['n(n − 1) · … · (n − k + 1)', 'scelte in ordine: k fattori, che partono da n e scendono'], [fr('n(n − 1) … (n − k + 1)', 'k!'), 'divido per i modi di riordinare i k scelti'], ['= ' + fr('n!', 'k! (n − k)!'), 'moltiplico sopra e sotto per (n − k)!: il numeratore diventa n!']]],
 ['f', 'C(n, k) = ' + fr('n!', 'k! (n − k)!') + ' &nbsp; con 0 ≤ k ≤ n', [['C(n, k)', 'si legge «n su k»; a lezione è scritto con n sopra k fra parentesi tonde'], ['C(n, 0) = 1', 'l’unico sottoinsieme senza elementi è ∅'], ['C(n, n) = 1', 'tutto l’insieme'], ['C(n, 1) = n', 'un elemento alla volta']]],
 ['p', 'Quando fai i conti usa la seconda riga, non i fattoriali interi: C(10, 3) = (10 · 9 · 8)/(3 · 2) = 120. Sopra ci sono k fattori che scendono da n, sotto k!.'],
 ['p', 'Un controllo gratis: sommando i sottoinsiemi con 0, 1, 2, …, n elementi devi ottenere tutti i sottoinsiemi, che sono 2^n.'],
 ['f', 'Σ_{k=0}^{n} C(n, k) = 2^n', [['k = 0', 'si parte da 0 perché c’è anche l’insieme vuoto']]],
 ['h', 'Il binomio di Newton'],
 ['f', '(a + b)^n = Σ_{k=0}^{n} C(n, k) a^k b^{n−k}', [['a^k b^{n−k}', 'gli esponenti fanno sempre n in tutto'], ['C(n, k)', 'quante volte compare quel pezzo'], ['a = b = 1', 'ridà la somma 2^n']]],
 ['p', 'Perché proprio i binomiali? Scrivi (a + b)(a + b)…(a + b), n parentesi. Sviluppare vuol dire scegliere da ogni parentesi una lettera. Per ottenere a^k b^{n−k} devi prendere a da k parentesi e b dalle altre. I modi di scegliere <b>quali</b> k parentesi sono C(n, k). È lo stesso conto dei gruppi di amici.'],
 ['es', 'un coefficiente con numeri e segni (costruito)', 'Qual è il coefficiente di x³ in (2x − 1)^5?', ['a = 2x, b = −1, n = 5. Mi serve k = 3.', 'C(5, 3) = (5 · 4 · 3)/(3 · 2) = 10.', 'Termine: 10 · (2x)³ · (−1)² = 10 · 8x³ = 80x³.'], '80.'],
 ['err', 'Dimenticare che l’esponente agisce su tutto a: (2x)³ è 8x³, non 2x³. E il segno di b segue la sua potenza: (−1)² = 1, ma per x² avresti (−1)³ = −1.'],
 ['idea', 'Se l’ordine conta: prodotto che scende. Se non conta: dividi per k!. Prima di scrivere una formula, chiediti quale dei due casi è.'],
 ['ricorda', ['Perché si divide per k!.', 'La formula di C(n, k) e quella comoda per i conti.', 'La somma di una riga: 2^n e perché.', 'Il binomio di Newton.', 'La spiegazione con le parentesi da cui si sceglie.']],
 ['prova', [['Quante strette di mano fra 8 persone, se ognuno la dà a tutti?', 'C(8, 2) = (8 · 7)/2 = 28: una stretta è un gruppo di due persone.'], ['Quanti sottoinsiemi con almeno 2 elementi ha un insieme di 6?', '2^6 − 1 − 6 = 57: tolgo il vuoto e i sei da un elemento.'], ['Quanto fa la somma dei C(n, k) 2^k per k da 0 a n?', '3^n: è il binomio con a = 2 e b = 1.']]]
] },

'l7-2': { domanda: 'Perché nel triangolo di Tartaglia ogni numero è la somma dei due sopra?', pezzi: [
 ['fig', figTartaglia(), 'Riga n, posto k (contando da 0): lì c’è C(n, k). Il 10 evidenziato è C(5, 2) = C(4, 1) + C(4, 2).'],
 ['h', 'Due proprietà'],
 ['f', 'C(n, k) = C(n, n − k)', [['simmetria', 'scegliere chi entra equivale a scegliere chi resta fuori']]],
 ['p', 'Serve nei conti: C(20, 18) sembra lungo, ma è C(20, 2) = (20 · 19)/2 = 190.'],
 ['f', 'C(n + 1, k + 1) = C(n, k) + C(n, k + 1)', [['0 ≤ k ≤ n − 1', 'così tutti e tre i simboli hanno senso'], ['nel triangolo', 'il numero sotto = somma dei due sopra']]],
 ['p', 'Il senso, prima del conto. Hai n + 1 persone, una si chiama Zoe. I gruppi di k + 1 persone sono di due tipi: <b>con Zoe</b>, e allora ne scegli altre k fra le n rimaste, oppure <b>senza Zoe</b>, e allora scegli tutte le k + 1 fra le n. Somma: fatto.'],
 ['p', 'Lo stesso si vede nelle potenze: (a + b)^{n+1} = (a + b)^n (a + b), quindi ogni pezzo nuovo nasce da due pezzi vecchi, uno moltiplicato per a e uno per b.'],
 ['passi', 'La dimostrazione con i fattoriali', [[fr('n!', 'k! (n − k)!') + ' + ' + fr('n!', '(k + 1)! (n − k − 1)!'), 'scrivo le definizioni'], ['denominatore comune (k + 1)! (n − k)!', 'al primo manca il fattore k + 1, al secondo n − k'], ['= ' + fr('n! (k + 1 + n − k)', '(k + 1)! (n − k)!'), 'sommo i numeratori: k si cancella'], ['= ' + fr('(n + 1)!', '(k + 1)! (n − k)!') + ' = C(n + 1, k + 1)', 'perché (n + 1) n! = (n + 1)!']]],
 ['p', 'A lezione la prof parte dicendo «dimostriamo per induzione», imposta il caso k = 0 e poi si accorge con voi che l’ipotesi induttiva <b>non è mai stata usata</b>. Il messaggio è voluto: non tutto quello che dipende da n si dimostra per induzione. Se la via diretta c’è, è più corta.'],
 ['idea', 'Prima di avviare un’induzione prova il conto diretto. L’induzione serve quando passare da n a n + 1 è più facile che attaccare n in generale.'],
 ['h', 'Quando usare il triangolo e quando no'],
 ['p', 'Per sviluppare (a + b)^4 il triangolo è perfetto: leggi 1, 4, 6, 4, 1. Per un solo coefficiente di (a + b)^10 no: dovresti scrivere tutte le righe prima. Qui la formula vince: il coefficiente di a³b⁷ è C(10, 3) = 120.'],
 ['es', 'un’equazione con i binomiali (costruito)', 'Trova n ≥ 2 tale che C(n, 2) = 36.', ['C(n, 2) = n(n − 1)/2.', 'n(n − 1) = 72.', 'Due interi consecutivi con prodotto 72: 9 · 8. L’altra soluzione, n = −8, non ha senso.'], 'n = 9.'],
 ['err', 'Contare i posti del triangolo da 1. La riga 1, 4, 6, 4, 1 è la <b>riga 4</b> (la prima è la riga 0) e il 6 sta al posto k = 2, non 3.'],
 ['int', 'Con segni alterni la somma di una riga dà 0: 1 − 4 + 6 − 4 + 1 = 0. È il binomio con a = −1 e b = 1, per n ≥ 1. In parole: i sottoinsiemi con un numero pari di elementi sono tanti quanti quelli con un numero dispari.'],
 ['ricorda', ['La simmetria e il suo significato.', 'La formula di Tartaglia.', 'La spiegazione con e senza Zoe.', 'I passaggi con i fattoriali.', 'Perché quella non è una dimostrazione per induzione.']],
 ['prova', [['Scrivi la riga 6 a partire dalla riga 5.', 'Da 1, 5, 10, 10, 5, 1: ottieni 1, 6, 15, 20, 15, 6, 1. La somma fa 64 = 2^6.'], ['C(12, 5) + C(12, 6) è un solo binomiale: quale?', 'C(13, 6), con n = 12 e k = 5.'], ['Se C(n, 3) = C(n, 7), quanto vale n?', '10: per simmetria 3 + 7 = n.']]]
] },

'l8-1': { domanda: 'Che cosa ha ℝ che manca a ℕ, a ℤ e a ℚ?', pezzi: [
 ['p', 'Un modo di rispondere è costruire i reali con le cifre decimali. La prof ne sceglie un altro, più pulito: non dice <b>che cosa sono</b> i numeri, dice <b>che regole rispettano</b>. Come negli scacchi: il cavallo è definito da come si muove, non dal legno di cui è fatto.'],
 ['h', 'Le proprietà di + e ·'],
 ['tab', ['', 'somma', 'prodotto'], [['commutativa', 'S1: a + b = b + a', 'P1: ab = ba'], ['associativa', 'S2: (a + b) + c = a + (b + c)', 'P2: (ab)c = a(bc)'], ['elemento neutro', 'S3: a + 0 = a', 'P3: a · 1 = a'], ['si torna indietro', 'S4: a + (−a) = 0', 'P4: a · a⁻¹ = 1, <b>solo se a ≠ 0</b>']]],
 ['p', 'Le lega la <b>distributiva</b> D: (a + b)c = ac + bc. È lei che ti permette di raccogliere e di sviluppare.'],
 ['h', 'Le proprietà di ≤'],
 ['ul', ['<b>O1</b>: due numeri si confrontano sempre, a ≤ b oppure b ≤ a.', '<b>O2</b>: se a ≤ b e b ≤ a, allora a = b. È il trucco per dimostrare un’uguaglianza con due disuguaglianze.', '<b>O3</b>: se a ≤ b e b ≤ c, allora a ≤ c. È la catena delle induzioni.', '<b>O4</b>: a ≤ a.', '<b>O5</b>: se a ≤ b, allora a + c ≤ b + c, per ogni c.', '<b>O6</b>: se a ≤ b e <b>c ≥ 0</b>, allora ac ≤ bc.']],
 ['err', 'Leggere O6 senza la condizione. O5 vale per ogni c, O6 solo per c ≥ 0. È la stessa attenzione di Bernoulli.'],
 ['h', 'Chi le rispetta'],
 ['fig', figScatole(), 'Ogni scatola aggiunge ciò che manca alla precedente. L’ultimo salto, da ℚ a ℝ, non riguarda i conti.'],
 ['ul', ['<b>ℕ</b> si ferma a S4: non c’è un naturale che sommato a 3 dia 0.', '<b>ℤ</b> ha gli opposti ma si ferma a P4: l’inverso di 2 non è intero.', '<b>ℚ</b> le verifica <b>tutte</b>.']],
 ['p', 'Quindi, se le regole fossero solo queste, non ci sarebbe modo di distinguere ℝ da ℚ: con somme, prodotti e confronti i razionali bastano. La cosa in più è l’<b>assioma di continuità</b>, che è l’argomento della pagina dopo.'],
 ['p', 'Tutto il resto dell’algebra che conosci si ricava. Un esempio per vedere come funziona il gioco:'],
 ['passi', 'Perché a · 0 = 0', [['a · 0 = a · (0 + 0)', 'S3: 0 + 0 = 0'], ['= a · 0 + a · 0', 'D, distributiva'], ['0 = a · 0', 'aggiungo ai due membri l’opposto di a · 0 (S4)']]],
 ['int', 'Con questo si capisce anche perché P4 esclude lo 0. Se 0 avesse un inverso c, avremmo 0 · c = 1, ma 0 · c = 0: si otterrebbe 0 = 1.'],
 ['es', 'quale regola sto usando (costruito)', 'Da 2x + 3 ≤ 11 a x ≤ 4: nomina le proprietà.', ['Sommo −3 ai due membri: O5 con c = −3 (che esiste per S4). Ottengo 2x ≤ 8.', 'Moltiplico per ½: O6, lecita perché ½ ≥ 0; ½ esiste per P4.', '½ · 2x = x per P2, P4 e P3.'], 'O5, poi O6. In ℤ il secondo passaggio non sarebbe scrivibile così, perché ½ non c’è.'],
 ['idea', 'Non devi recitare tredici sigle. Devi sapere: somma e prodotto hanno le stesse quattro regole, la distributiva le unisce, l’ordine va d’accordo con la somma sempre e con il prodotto solo per fattori ≥ 0.'],
 ['ricorda', ['Le quattro regole di + e le quattro di ·.', 'La distributiva.', 'Le due regole che legano ≤ alle operazioni.', 'Dove si fermano ℕ e ℤ.', 'Che ℚ le ha tutte, e che cosa manca.']],
 ['prova', [['L’insieme {0, 1, −1} con le solite operazioni rispetta S4?', 'Ogni elemento ha l’opposto nell’insieme, ma 1 + 1 = 2 è fuori: la somma non è nemmeno definita lì dentro.'], ['Se a ≤ b e c < 0, che relazione c’è fra ac e bc?', 'ac ≥ bc: il verso si inverte.'], ['Come useresti O2 per dimostrare che due numeri sono uguali?', 'Dimostrando prima a ≤ b e poi b ≤ a.']]]
] },

'l8-2': { domanda: 'Se la retta dei razionali è fittissima, dove sono i buchi?', pezzi: [
 ['p', 'Fra due razionali ce n’è sempre un altro: basta la media. Eppure √2 non c’è. I razionali sono fitti ma <b>bucati</b>, e l’assioma di continuità dice che ℝ non lo è. Per dirlo senza la parola «buco» serve un’idea: due insiemi uno a sinistra dell’altro, e qualcosa in mezzo.'],
 ['h', 'A sinistra di'],
 ['f', 'A è a sinistra di B &nbsp; se &nbsp; a ≤ b per ogni a ∈ A e ogni b ∈ B', [['ogni, ogni', 'un solo a che supera un solo b rovina tutto'], ['≤', 'possono anche toccarsi, ma al massimo in <b>un</b> punto']]],
 ['p', '{1, 4, 6, 10} è a sinistra di {11, 15, 18}. Non lo è di {2, 11, 15, 18}: il 4 supera il 2. ]0, 1] è a sinistra di [1, 3] anche se l’1 è in comune.'],
 ['h', 'L’assioma di continuità'],
 ['f', 'A, B ⊆ ℝ non vuoti, A a sinistra di B<br>⇒ esiste c ∈ ℝ : a ≤ c ≤ b &nbsp; ∀a ∈ A, ∀b ∈ B', [['c', '<b>elemento separatore</b>'], ['esiste', 'l’assioma non dice che è unico'], ['non vuoti', 'si dà per scontato a lezione, ma serve']]],
 ['fig', figSeparatore(), 'In alto c’è spazio: ogni numero di [10, 11] separa. In basso A e B si toccano: l’unico separatore è 1.'],
 ['tab', ['A', 'B', 'separatori'], [['{1, 4, 6, 10}', '{11, 15, 18}', 'tutto [10, 11]'], [']0, 1]', ']1, +∞[', 'solo 1'], [']0, 1]', '[1, 3]', 'solo 1'], [']0, 1[', ']1, 3]', 'solo 1, che non sta né in A né in B']]],
 ['p', 'L’ultimo caso è il più istruttivo. Se togli l’1 dalla retta, A e B restano lì, uno a sinistra dell’altro, e in mezzo non c’è più niente: hai fatto un buco.'],
 ['h', 'Il buco di ℚ'],
 ['p', 'Prendi A = {q ∈ ℚ, q > 0 : q² < 2} e B = {q ∈ ℚ, q > 0 : q² > 2}. A è a sinistra di B. In ℝ il separatore c’è, è unico e soddisfa c² = 2. Ma nessun razionale ha quadrato 2, quindi <b>in ℚ il separatore non esiste</b>.'],
 ['fig', figBuco(), 'Con i soli razionali puoi avvicinarti quanto vuoi da una parte e dall’altra, ma il punto in mezzo manca.'],
 ['passi', 'Perché √2 non è una frazione', [['(' + fr('p', 'q') + ')² = 2', 'per assurdo, con la frazione già <b>ridotta ai minimi termini</b>'], ['p² = 2q²', 'p² è pari, quindi p è pari: p = 2m'], ['4m² = 2q² ⇒ q² = 2m²', 'allora anche q è pari'], ['p e q pari', 'contraddizione: la frazione si poteva ridurre']]],
 ['int', 'A lezione questo è citato con «si può dimostrare». La dimostrazione è quella classica qui sopra; il passaggio «p² pari ⇒ p pari» è il contronominale già visto nella lezione 2.'],
 ['err', 'Dire che l’assioma vale solo se fra A e B c’è spazio, o che il separatore deve stare in A o in B. Né l’uno né l’altro: può essere uno solo e stare fuori da tutti e due.'],
 ['h', 'Quanti sono i numeri'],
 ['p', 'ℕ è infinito. Un insieme che si può mettere in fila, primo, secondo, terzo…, senza dimenticare nessuno, si dice <b>numerabile</b>: «infinito tanto quanto ℕ». ℤ lo è (0, 1, −1, 2, −2, …), ℚ anche. ℝ <b>no</b>: è un infinito più grande. I razionali, pur fitti, sono pochissimi in confronto.'],
 ['es', 'trovare i separatori (costruito)', 'A = {1 − 1/n : n ≥ 1}, B = {1 + 1/n : n ≥ 1}. Quali sono i separatori?', ['A = 0, 1/2, 2/3, …; B = 2, 3/2, 4/3, …. Ogni a < 1 < b, quindi A è a sinistra di B.', 'c = 1 separa.', 'Se c > 1, prendo n con 1/n < c − 1: allora 1 + 1/n < c, e c non sta più sotto tutto B. Se c < 1, stesso ragionamento con A.'], 'Solo c = 1.'],
 ['ricorda', ['Definizione di «a sinistra di».', 'Enunciato dell’assioma con le ipotesi.', 'Un esempio con tanti separatori e uno con uno solo.', 'I due insiemi che mostrano il buco di ℚ.', 'Che cosa vuol dire numerabile e quali insiemi lo sono.']],
 ['prova', [['Due insiemi, uno a sinistra dell’altro, possono avere due punti in comune?', 'No. Se x < y stessero in tutti e due, y ∈ A e x ∈ B violerebbero y ≤ x.'], ['L’assioma vale in ℤ?', 'La proprietà del separatore sì (fra interi non ci sono buchi di questo tipo), ma a ℤ manca P4. ℝ è l’unico ad avere tutto insieme.'], ['Fra 1,41 e 1,42 ci sono razionali? E irrazionali?', 'Infiniti di tutti e due: per esempio 1,415 e √2.']]]
] },

'l9-1': { domanda: 'Qual è il numero più grande di [0, 1[?', pezzi: [
 ['p', 'Prova a dirlo. 0,9? C’è 0,99. 0,99? C’è 0,999. Qualunque numero scegli dentro, ce n’è uno più grande ancora dentro. E 1, che li supera tutti, non fa parte dell’insieme. Risposta: <b>non c’è</b>. In questa pagina si dà un nome a tutti i pezzi della situazione.'],
 ['p', 'Da qui in poi A è un sottoinsieme di ℝ non vuoto.'],
 ['h', 'Maggioranti e minoranti'],
 ['f', 'c è maggiorante di A &nbsp; se &nbsp; a ≤ c per ogni a ∈ A<br>c è minorante di A &nbsp; se &nbsp; a ≥ c per ogni a ∈ A', [['M_A', 'l’insieme di tutti i maggioranti'], ['c', 'può stare in A oppure no']]],
 ['fig', figMagg(), 'A = [1, 3[. I maggioranti sono tutti i numeri ≥ 3, i minoranti tutti quelli ≤ 1.'],
 ['p', 'Se c è un maggiorante lo è anche ogni numero più grande. Quindi ce ne sono infiniti oppure <b>nessuno</b>: per ℕ, M_A = ∅, perché nessun numero sta sopra tutti i naturali.'],
 ['h', 'Limitato'],
 ['tab', ['A si dice', 'se', 'esempio'], [['limitato superiormente', 'ha almeno un maggiorante', ']−∞, 5]'], ['limitato inferiormente', 'ha almeno un minorante', 'ℕ'], ['limitato', 'tutte e due le cose', '[0, 3['], ['né l’una né l’altra', 'nessun maggiorante e nessun minorante', 'ℤ']]],
 ['p', '«Non limitato superiormente», negando con le regole della lezione 2: per ogni c esiste a ∈ A con a > c. Tienila pronta, serve nella pagina dopo.'],
 ['h', 'Massimo e minimo'],
 ['f', 'ā è il massimo di A &nbsp; se &nbsp; <b>ā ∈ A</b> e a ≤ ā per ogni a ∈ A', [['ā ∈ A', 'la condizione che fa la differenza: il massimo è un maggiorante <b>che sta dentro</b>'], ['minimo', 'uguale, con ≥']]],
 ['p', 'Se c’è, il massimo è unico: due massimi starebbero tutti e due in A e ognuno sarebbe ≤ dell’altro, quindi uguali (O2).'],
 ['tab', ['A', 'min', 'max'], [['{1, 5, 10, 24}', '1', '24'], ['[0, 1]', '0', '1'], ['[0, 1[', '0', 'non esiste'], [']0, 1[', 'non esiste', 'non esiste'], ['ℕ', '0', 'non esiste']]],
 ['err', 'Pensare «limitato, quindi ha massimo». Vale il contrario: se ha massimo è limitato superiormente. [0, 1[ è limitato e non ha massimo. Un insieme <b>finito</b> invece massimo e minimo li ha sempre.'],
 ['idea', 'Domanda da farti sempre: il numero che sta al bordo è <b>dentro</b> l’insieme? Se sì è massimo (o minimo), se no il massimo non c’è.'],
 ['es', 'un insieme a pezzi (costruito)', 'A = ]−2, 0] ∪ {3} ∪ [4, 5[. È limitato? Ha massimo e minimo?', ['Tutti gli elementi stanno fra −2 e 5: è limitato.', 'In alto il bordo è 5, che non sta in A; e nessun elemento di [4, 5[ è il più grande. Niente massimo.', 'In basso il bordo è −2, che non sta in A. Niente minimo.'], 'Limitato, senza massimo né minimo. Il fatto che 0 e 3 ci siano non conta: contano solo i bordi estremi.'],
 ['int', 'Per dimostrare che [0, 1[ non ha massimo: se a ∈ [0, 1[, il punto medio (a + 1)/2 è più grande di a ed è ancora < 1. Quindi nessun a può essere il massimo.'],
 ['ricorda', ['Definizione di maggiorante e di minorante.', 'I tre tipi di «limitato».', 'Definizione di massimo, con la condizione ā ∈ A.', 'Un insieme limitato senza massimo.', 'Perché il massimo, se c’è, è unico.']],
 ['prova', [['I maggioranti di {1 − 1/n : n ≥ 1} quali sono?', 'Tutti i numeri ≥ 1: gli elementi si avvicinano a 1 quanto vuoi senza raggiungerlo.'], ['Un insieme può avere minimo e non essere limitato inferiormente?', 'No: il minimo è un minorante, quindi l’insieme è limitato inferiormente.'], ['Se B ⊆ A e A è limitato, B è limitato?', 'Sì: un maggiorante di A lo è anche di B, e così per i minoranti.']]]
] },

'l9-2': { domanda: 'Se il massimo non c’è, quale numero può farne le veci?', pezzi: [
 ['p', 'Per [0, 1[ la risposta naturale è 1: non sta dentro, ma è il punto dove l’insieme va a sbattere. Come lo descrivi? Guardando dall’altra parte: fra tutti i maggioranti (1; 1,5; 2; 100…) è il <b>più piccolo</b>. È il bordo più stretto possibile.'],
 ['h', 'La definizione'],
 ['f', 'A non limitato superiormente: sup A = +∞<br>A limitato superiormente: sup A = <b>minimo</b> dei maggioranti', [['sup A', '<b>estremo superiore</b>'], ['inf A', 'estremo inferiore: −∞ se A non è limitato inferiormente, altrimenti il <b>massimo dei minoranti</b>']]],
 ['p', 'Una cosa va dimostrata: chi garantisce che l’insieme dei maggioranti abbia un minimo? In ℚ potrebbe non averlo. In ℝ lo garantisce l’assioma di continuità.'],
 ['passi', 'Il minimo dei maggioranti esiste', [['M_A ≠ ∅', 'perché A è limitato superiormente'], ['A è a sinistra di M_A', 'è la definizione di maggiorante: a ≤ m'], ['∃c : a ≤ c ≤ m', 'assioma di continuità'], ['c ∈ M_A', 'dalla prima metà: c è un maggiorante'], ['c = min M_A', 'dalla seconda metà: è ≤ di tutti gli altri']]],
 ['p', 'Conclusione: <b>sup e inf esistono sempre</b> (eventualmente infiniti), e il sup è unico perché un minimo è unico.'],
 ['h', 'Sup e massimo'],
 ['ul', ['Se il massimo esiste, coincide con il sup. Infatti è un maggiorante, e nessun maggiorante può essere più piccolo: dovrebbe stare sopra ā, che è un elemento di A.', 'Se il sup è un numero che <b>non</b> sta in A, il massimo non esiste.']],
 ['tab', ['A', 'inf', 'sup'], [['[0, 3[', '0, è minimo', '3, non è massimo'], ['ℕ', '0, è minimo', '+∞']]],
 ['h', 'La caratterizzazione con ε'],
 ['p', 'La definizione è pulita ma scomoda da verificare. Questa è la versione che si usa negli esercizi.'],
 ['f', 'sup A = L ∈ ℝ &nbsp; se e solo se<br>(1) a ≤ L per ogni a ∈ A<br>(2) per ogni ε > 0 esiste a ∈ A con a ≥ L − ε', [['(1)', 'L è un maggiorante'], ['(2)', 'appena scendi sotto L, anche di pochissimo, trovi un elemento di A: L non si può abbassare'], ['sup A = +∞', 'per ogni R ∈ ℝ esiste a ∈ A con a ≥ R']]],
 ['fig', figEps(), 'Puoi scegliere ε piccolo quanto vuoi: fra L − ε e L c’è sempre qualche elemento di A. Dopo L, nessuno.'],
 ['passi', 'Dimostrazione', [['sup A = L ⇒ (1)', 'L è un maggiorante per definizione'], ['sup A = L ⇒ (2)', 'per assurdo: se (2) è falsa, esiste ε₀ > 0 con a < L − ε₀ per ogni a. Allora L − ε₀ è un maggiorante più piccolo di L: impossibile'], ['(1) e (2) ⇒ sup A = L', 'per (1) L è un maggiorante; per (2) nessun numero più piccolo di L lo è. Quindi L è il minimo']]],
 ['p', 'La prof lascia per esercizio la versione per l’inf. Si ribalta tutto: l ∈ ℝ è l’inf se a ≥ l per ogni a, e per ogni ε > 0 esiste a ∈ A con a ≤ l + ε.'],
 ['es', 'una frazione che cresce (costruito)', 'A = {' + fr('2n', 'n + 1') + ' : n ∈ ℕ}. Trova inf, sup, min, max.', ['Riscrivo: 2n/(n + 1) = 2 − 2/(n + 1). Cresce con n.', 'n = 0 dà 0: è il più piccolo, quindi min = inf = 0.', 'Candidato sup: 2. (1): 2 − 2/(n + 1) < 2, vero.', '(2): dato ε, voglio 2 − 2/(n + 1) ≥ 2 − ε, cioè n + 1 ≥ 2/ε. Un naturale così esiste.', '2 non è mai raggiunto: niente massimo.'], 'inf = min = 0, sup = 2, il massimo non esiste.'],
 ['err', 'Scrivere «max = 2» perché i valori si avvicinano a 2. Avvicinarsi dà il sup; per il massimo un elemento deve <b>essere</b> 2.'],
 ['idea', 'Negli esercizi: congettura L guardando i valori, verifica (1) con una disuguaglianza e (2) risolvendo rispetto a n. In (2) è n che dipende da ε.'],
 ['ricorda', ['Definizione di sup, nei due casi.', 'Perché il minimo dei maggioranti esiste.', 'Relazione fra sup e massimo.', 'Le due condizioni con ε e quella per +∞.', 'La dimostrazione della caratterizzazione.']],
 ['prova', [['Se B ⊆ A (non vuoti), come sono sup B e sup A?', 'sup B ≤ sup A: ogni maggiorante di A lo è di B, quindi il minimo per B non può essere più grande.'], ['Vero o falso: se sup A = 5, allora 4,99 ∈ A.', 'Falso. So solo che c’è un elemento ≥ 4,99 (e ≤ 5): per esempio A = {5}.'], ['inf e sup di {(−1)^n + 1/n : n ≥ 1}?', 'n pari: 1 + 1/n, massimo 3/2 per n = 2. n dispari: −1 + 1/n, che si avvicina a −1 dall’alto. sup = max = 3/2, inf = −1 non raggiunto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
