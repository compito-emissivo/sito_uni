/* Teoria del Blocco 3 di Analisi, prima parte · lezioni 16 e 17 della prof.ssa Ghisi (successioni, definizioni di limite, teoremi algebrici e di confronto).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b3_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, F = T.freccia, D = g.AnDis;
function suc(f, da, a, c, r) { var o = [], n; for (n = da; n <= a; n++) o.push([n, f(n), typeof c === 'function' ? c(n) : c, 0, r || 3.5]); return o; }
function segno(n) { return n % 2 ? -1 : 1; }
function figDefFreq() {
 var h = '', r = function (y, t, f, c) { h += s(8, y - 18, t, { b: 1, c: c }); for (var n = 0; n < 14; n++) h += '<circle cx="' + (18 + n * 22.5) + '" cy="' + y + '" r="8" fill="' + (f(n) ? c : 'none') + '" fill-opacity=".85" stroke="' + (f(n) ? c : C.mu) + '" stroke-width="1.5"/>'; };
 r(38, 'definitivamente: da n₀ in poi sempre', function (n) { return n === 1 || n === 3 || n >= 5; }, C.ok); r(98, 'solo frequentemente: infinite volte sì', function (n) { return n % 2 === 0; }, C.s);
 return T.svg(330, 130, 'Due file di pallini: nella prima da un certo punto sono tutti pieni, nella seconda si alternano pieni e vuoti.', h + s(130, 66, 'n₀', { a: 'middle', b: 1 }) + s(165, 124, 'pieno = P(n) è vera; si parte da n = 0', { a: 'middle', g: 13 }));
}
function figMonLim() {
 return [D.piano({ w: 190, h: 170, alt: 'n fratto n più 1: cresce restando sotto 1.', x: [-0.8, 9.5], y: [-1.3, 1.5], nx: 'n', ny: '', ty: [[1, '1']], tx: [[9, '9']], curve: [{ f: function () { return 1; }, da: 0, c: C.mu, tr: 1, w: 1.5 }], punti: suc(function (n) { return n / (n + 1); }, 0, 9, C.ok), testi: [[0.4, -0.95, 'cresce', { c: C.ok, b: 1 }]] }),
  D.piano({ w: 190, h: 170, alt: 'Meno 1 alla n per n fratto n più 1: salta fra vicino a 1 e vicino a meno 1.', x: [-0.8, 9.5], y: [-1.3, 1.5], nx: '', ny: '', ty: [[1, '1'], [-1, '−1']], curve: [{ f: function () { return 1; }, da: 0, c: C.mu, tr: 1, w: 1.5 }, { f: function () { return -1; }, da: 0, c: C.mu, tr: 1, w: 1.5 }], punti: suc(function (n) { return segno(n) * n / (n + 1); }, 0, 9, C.s) })];
}
function figStriscia() {
 var f = function (n) { return 2 + segno(n) * 3 / n; }, e = 0.5; return D.piano({ w: 330, h: 230, alt: 'Punti che oscillano intorno a L: da n con zero in poi stanno tutti nella striscia fra L meno epsilon e L più epsilon.', x: [-0.8, 16], y: [-1.4, 4], nx: 'n', ny: '', ty: [[2, 'L', 0]], tx: [[6, 'n₀']], aree: [{ f: function () { return 2 + e; }, g: function () { return 2 - e; }, da: 0, a: 15.6, c: C.ok }], seg: [[0, 2, 15.6, 2, C.mu, 1], [6, 0, 6, 3.6, C.mu, 1]], punti: suc(f, 1, 15, function (n) { return n >= 6 ? C.ok : C.d; }), testi: [[7.4, 2.75, 'L + ε', { g: 13 }], [7.4, 1.05, 'L − ε', { g: 13 }], [7, 3.5, 'da qui tutti dentro', { c: C.ok, b: 1 }]] });
}
function figPenelope() {
 var v = [1], n; for (n = 1; n < 14; n++) v.push(v[n - 1] + (n % 2 ? 2 : -1));
 return [D.piano({ w: 190, h: 170, alt: 'Due passi avanti e uno indietro: va a più infinito senza essere crescente.', x: [-0.8, 14], y: [-1, 9.5], nx: 'n', ny: '', punti: v.map(function (y, i) { return [i, y, C.p, 0, 3.5]; }), seg: v.slice(1).map(function (y, i) { return [i, v[i], i + 1, y, C.p]; }), testi: [[0.6, 8, '+2, −1, +2, −1, …', { c: C.p, b: 1 }]] }),
  D.piano({ w: 190, h: 170, alt: 'Meno 1 alla n fratto n: tende a zero cambiando sempre segno.', x: [-0.8, 14], y: [-1.2, 1.2], nx: '', ny: '', punti: suc(function (n) { return segno(n) / n; }, 1, 13, C.s), testi: [[4, 0.85, '(−1)^n / n', { c: C.s, b: 1 }]] })];
}
function figUnoSuN() { return D.piano({ w: 330, h: 200, alt: 'Successione 1 su n: con epsilon uguale a 0,2 da n uguale a 5 in poi sta nella striscia.', x: [-0.8, 15], y: [-0.35, 1.15], nx: 'n', ny: '', ty: [[0.2, 'ε']], tx: [[5, '5'], [10, '10']], aree: [{ f: function () { return 0.2; }, g: function () { return -0.2; }, da: 0, a: 14.6, c: C.ok }], punti: suc(function (n) { return 1 / n; }, 1, 14, function (n) { return n >= 5 ? C.ok : C.d; }), testi: [[6, 0.5, 'ε = 0,2 → n₀ = 5', { c: C.ok, b: 1 }]] }); }
function figIndet() { return D.piano({ w: 330, h: 220, alt: 'Tre differenze fra successioni che vanno a più infinito: una resta 5, una sale, una scende.', x: [-0.4, 6.4], y: [-13, 13], nx: 'n', ny: '', ty: [[5, '5']], tx: [[1, '1'], [5, '5', 1]], punti: suc(function () { return 5; }, 0, 6, C.s).concat(suc(function (n) { return n * n - n; }, 0, 4, C.ok), suc(function (n) { return n - n * n; }, 2, 4, C.d)), testi: [[4.3, 7, '(n + 5) − n', { c: C.s, b: 1 }], [1.7, 10.5, 'n² − n', { c: C.ok, b: 1 }], [1.7, -10.5, 'n − n²', { c: C.d, b: 1 }]] }); }
function figCarab() { return D.piano({ w: 330, h: 200, alt: 'Meno 1 alla n fratto n chiusa fra meno 1 su n e 1 su n.', x: [-0.6, 14], y: [-1.2, 1.2], nx: 'n', ny: '', curve: [{ f: function (x) { return 1 / x; }, da: 0.85, a: 13.6, c: C.p }, { f: function (x) { return -1 / x; }, da: 0.85, a: 13.6, c: C.p }], punti: suc(function (n) { return segno(n) / n; }, 1, 13, C.s), testi: [[2, 0.85, 'c_n = 1/n', { c: C.p, b: 1 }], [2, -0.95, 'a_n = −1/n', { c: C.p, b: 1 }], [7, 0.45, 'b_n in mezzo', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi', 'b3', {
'l16': { filo: 'Una successione è una fila infinita di numeri. La domanda è sempre: <b>dove va a finire?</b> Per rispondere bene serve una parola, «definitivamente», che vuol dire «da un certo punto in poi». Capita quella, le definizioni di limite sono la stessa frase detta tre volte.' },
'l17': { filo: 'Calcolare limiti con la definizione è faticoso. La lezione 17 la usa una volta, poi costruisce gli attrezzi per non farlo più: operazioni fra limiti e confronti. E mette i cartelli di pericolo dove gli attrezzi non funzionano: le forme indeterminate.' },

'l16-1': { domanda: 'Che cosa vuol dire «da un certo punto in poi»?', pezzi: [
 ['p', 'Fai una dieta. «Definitivamente a dieta» vuol dire che da un certo giorno non sgarri più. «Frequentemente a dieta» vuol dire che ci torni infinite volte, ma magari sgarri infinite volte lo stesso. Le due parole della lezione hanno questo significato, niente di più.'],
 ['fig', figDefFreq(), 'Sopra i primi sì e no non contano: conta che da n₀ in poi non ci sia più nessun no.'],
 ['f', 'P(n) vera <b>definitivamente</b>: &nbsp; ∃n₀ : ∀n ≥ n₀, P(n) è vera<br>P(n) vera <b>frequentemente</b>: &nbsp; ∀n₀ ∃n > n₀ : P(n) è vera', [['P(n)', 'un predicato: una frase che dipende da n'], ['n₀', 'l’ultima soglia: dopo non ci sono più eccezioni'], ['seconda riga', 'per quanto avanti tu vada, ne trovi ancora: P(n) è vera per infiniti n']]],
 ['p', 'Un modo pratico per ricordarle. Definitivamente: le eccezioni sono in numero <b>finito</b>. Frequentemente: i casi buoni sono <b>infiniti</b>.'],
 ['tab', ['P(n)', 'definitivamente', 'frequentemente'], [['n ≥ 10', 'sì', 'sì'], ['n è pari', 'no', 'sì, e frequentemente è anche falsa'], ['n ≤ 1000', 'no', 'no: vera solo per finiti n'], ['n² ≥ 50', 'sì, da n = 8', 'sì']]],
 ['p', 'Definitivamente implica frequentemente: se da n₀ in poi è sempre vera, è vera infinite volte. Il viceversa è falso, come dice «n è pari».'],
 ['h', 'La negazione'],
 ['p', 'Con le regole del blocco 1 scambi i quantificatori e neghi la frase. La negazione di «definitivamente vera» è «<b>frequentemente falsa</b>». Non è «definitivamente falsa»: basta una ricaduta ogni tanto, purché infinite volte.'],
 ['h', 'Due proprietà insieme'],
 ['p', 'Se P(n) vale da n₁ in poi e Q(n) da n₂ in poi, valgono insieme da max{n₁, n₂}. Questo piccolo fatto sta dentro quasi tutte le dimostrazioni sui limiti. Con «frequentemente» non funziona: «n è pari» e «n è dispari» sono vere infinite volte, e mai insieme.'],
 ['es', 'trovare la soglia (costruito)', 'P(n) = «n² − 10n ≥ 0». È vera definitivamente?', ['n² − 10n = n(n − 10).', 'Per n ≥ 10 i due fattori sono ≥ 0: vera.', 'Per n da 1 a 9 è falsa, per n = 0 è vera.'], 'Sì, con n₀ = 10. Il sì isolato in n = 0 non sposta niente. Anche n₀ = 200 andrebbe bene: non serve il più piccolo.'],
 ['err', 'Credere che n₀ debba essere «quello giusto». Se una soglia funziona, funziona ogni soglia più grande. Quando ti serve n₀, prendi quello comodo.'],
 ['ricorda', ['Definitivamente: finite eccezioni.', 'Frequentemente: infiniti casi buoni.', 'Quale implica quale e il controesempio.', 'La negazione di definitivamente.', 'Il trucco del massimo fra n₁ e n₂.']],
 ['prova', [['«n è un multiplo di 7»: come è vera?', 'Frequentemente vera e frequentemente falsa.'], ['Se P(n) è falsa solo per n = 3 e n = 1000, è vera definitivamente?', 'Sì, da n₀ = 1001.'], ['P definitivamente vera e Q frequentemente vera. E «P e Q»?', 'Frequentemente vera: fra gli infiniti n buoni per Q, quelli oltre n₀ sono buoni anche per P.']]]
] },

'l16-2': { domanda: 'Una fila di numeri che cresce sempre può restare sotto un tetto?', pezzi: [
 ['p', 'Sì: 0, 1/2, 2/3, 3/4, 4/5, … Cresce a ogni passo e non arriva mai a 1. «Crescere» e «diventare grande» sono due cose diverse, e questa pagina le separa.'],
 ['h', 'Che cos’è una successione'],
 ['p', 'È una funzione da ℕ a ℝ. Invece di f(n) si scrive a_n. Con (a_n) si indica tutta la fila, con a_n un termine. Può anche partire da un certo n in poi: a_n = √(n − 2026) esiste solo per n ≥ 2026, e va bene. Per i limiti conta che sia definita <b>definitivamente</b>.'],
 ['p', 'Si disegna in due modi: nel piano, un puntino per ogni n; oppure sulla retta, segnando solo i valori. Il primo è quasi sempre più chiaro.'],
 ['h', 'Monotone'],
 ['tab', ['per ogni n', 'la successione è'], [['a_n ≤ a_{n+1}', 'debolmente crescente'], ['a_n < a_{n+1}', 'strettamente crescente'], ['a_n ≥ a_{n+1}', 'debolmente decrescente'], ['a_n > a_{n+1}', 'strettamente decrescente']]],
 ['p', 'Perché basta guardare il termine <b>dopo</b>, mentre per le funzioni confrontavi tutte le coppie? Perché le disuguaglianze si incatenano:'],
 ['f', 'a_n ≤ a_{n+1} ≤ a_{n+2} ≤ … ≤ a_m &nbsp; per ogni m > n', [['quindi', 'il confronto fra vicini dà il confronto fra lontani']]],
 ['p', 'In pratica: studi il segno di a_{n+1} − a_n. Se i termini sono positivi puoi confrontare a_{n+1}/a_n con 1, comodo con potenze e fattoriali.'],
 ['h', 'Limitate'],
 ['f', '∃M > 0 : −M ≤ a_n ≤ M &nbsp; per ogni n', [['M', 'un numero solo, uguale per tutti gli n'], ['cioè', '|a_n| ≤ M: tutta la fila sta in [−M, M]']]],
 ['fig', figMonLim(), 'A sinistra crescente e limitata. A destra limitata e non monotona: i valori assoluti sono gli stessi, il segno salta.'],
 ['es', 'monotona e limitata (costruito)', 'a_n = (2n + 1)/(n + 2). Cresce? È limitata?', ['Scrivo a_n = 2 − 3/(n + 2): infatti 2(n + 2) − 3 = 2n + 1.', 'Se n cresce, 3/(n + 2) diminuisce, quindi a_n aumenta.', '3/(n + 2) è positivo, quindi a_n < 2. E a₀ = 1/2 è il più piccolo.'], 'Strettamente crescente e limitata: 1/2 ≤ a_n < 2. Riscrivere la frazione ha evitato il conto di a_{n+1} − a_n.'],
 ['err', 'Controllare i primi termini e fermarsi. n² − 6n scende fino a n = 3 e poi sale: 0, −5, −8, −9, −8, … Non è monotona, ma lo è definitivamente. La definizione chiede <b>ogni</b> n.'],
 ['idea', 'Con i limiti le parole «da un certo punto in poi» bastano sempre: puoi buttare via i primi mille termini senza cambiare il finale.'],
 ['ricorda', ['Successione: funzione da ℕ a ℝ.', 'Le quattro definizioni di monotona.', 'Perché basta il confronto con il termine dopo.', 'Definizione di limitata.', 'Un esempio crescente e limitato.']],
 ['prova', [['(−2)^n è limitata?', 'No: i valori assoluti 1, 2, 4, 8, … superano ogni M.'], ['a_n = n!/2^n è monotona?', 'Il rapporto a_{n+1}/a_n è (n + 1)/2: per n = 0 vale 1/2, da n = 1 in poi è ≥ 1. Crescente solo da n = 1.'], ['Una successione costante?', 'È debolmente crescente, debolmente decrescente e limitata.']]]
] },

'l16-3': { domanda: 'Come si dice con precisione «si avvicina a L»?', pezzi: [
 ['p', '«Si avvicina» non basta: 1/n si avvicina anche a −5, un pochino a ogni passo. Serve dire: si avvicina <b>quanto voglio</b>, e poi <b>ci resta</b>. Pensa a una sfida. Tu scegli una tolleranza ε, piccola quanto ti pare. Io devo indicarti da che punto la successione non sgarra più. Se vinco sempre, il limite è L.'],
 ['f', '∀ε > 0 &nbsp; ∃n₀ : ∀n ≥ n₀ &nbsp; L − ε ≤ a_n ≤ L + ε', [['ε', 'la tolleranza, scelta per prima da chi sfida'], ['n₀', 'la mia risposta: dipende da ε'], ['in breve', 'per ogni ε > 0 si ha L − ε ≤ a_n ≤ L + ε <b>definitivamente</b>'], ['si scrive', 'a_n → L, oppure lim a_n = L']]],
 ['fig', figStriscia(), 'La striscia verde è alta 2ε. I punti rossi sono le eccezioni: sempre in numero finito. Con una striscia più stretta n₀ si sposta a destra.'],
 ['p', 'L’ordine dei quantificatori è tutto. Se scrivi «∃n₀ : ∀ε» chiedi la stessa soglia per ogni tolleranza: succede solo se la successione da un certo punto vale esattamente L.'],
 ['h', 'Limite infinito'],
 ['p', 'Stessa sfida, ma con un’asticella R che scegli alta quanto vuoi.'],
 ['f', 'a_n → +∞: &nbsp; ∀R > 0 &nbsp; a_n ≥ R definitivamente<br>a_n → −∞: &nbsp; ∀R > 0 &nbsp; a_n ≤ −R definitivamente', [['R', 'l’asticella: la successione deve superarla e non tornare più sotto']]],
 ['h', 'Esiste sempre? No'],
 ['p', 'Una successione può non avere limite. (−1)^n salta fra 1 e −1: con ε = 1/2 nessuna striscia contiene tutti e due i valori. Se però il limite esiste, è <b>unico</b>: con due limiti diversi prendi due strisce che non si toccano, e la successione dovrebbe stare definitivamente in tutte e due.'],
 ['tab', ['successione', 'comportamento'], [['1/n', 'tende a 0'], ['costante −1', 'tende a −1'], ['n²', 'tende a +∞'], ['(−1)^n', 'non ha limite']]],
 ['h', 'Da sopra e da sotto'],
 ['p', 'a_n → L⁺ vuol dire che tende a L <b>e</b> definitivamente a_n > L: usa solo la metà alta della striscia. a_n → L⁻ è l’analogo da sotto. Sembra un dettaglio, ma quando dividerai per qualcosa che va a 0 sarà decisivo.'],
 ['f', 'a_n → L⁺: &nbsp; ∀ε > 0 &nbsp; L < a_n ≤ L + ε definitivamente', [['L <', 'stretto: il valore L non è permesso']]],
 ['es', 'leggere il segno (costruito)', 'a_n = 5 − 1/(n + 1): che limite ha, e da che parte ci arriva?', ['1/(n + 1) → 0, quindi a_n → 5.', '1/(n + 1) è sempre positivo, quindi a_n < 5 per ogni n.'], 'a_n → 5⁻.'],
 ['err', 'Dire «a_n si avvicina a L senza mai raggiungerlo». Raggiungerlo è permesso: la costante −1 tende a −1. E può anche superarlo e tornare indietro, purché resti nella striscia.'],
 ['ricorda', ['La definizione con ε e il ruolo di n₀.', 'La versione con «definitivamente».', 'Le due definizioni infinite, con R.', 'Perché il limite è unico.', 'Che cosa aggiungono L⁺ e L⁻.']],
 ['prova', [['Se a_n → 3, quanti termini possono stare fuori da [2,9; 3,1]?', 'Solo un numero finito.'], ['n·(−1)^n tende a qualcosa?', 'No: i pari vanno a +∞, i dispari a −∞.'], ['Nella definizione puoi mettere < al posto di ≤ ?', 'Sì, è equivalente: vale per ogni ε, quindi basta usare ε/2.']]]
] },

'l16-4': { domanda: 'Quali frasi «ovvie» sui limiti sono false?', pezzi: [
 ['p', 'La prof chiude la lezione con una lista di «miti da sfatare». Sono frasi che suonano vere e che all’esame ingannano. Ognuna cade con <b>un</b> esempio, e vale la pena ricordare l’esempio, non la frase.'],
 ['h', 'Mito 1: se va a +∞, prima o poi cresce'],
 ['p', 'Falso. Costruisci la successione così: parti da 1, poi +2, −1, +2, −1, … Viene 1, 3, 2, 4, 3, 5, 4, … È la tela di Penelope: ogni due passi guadagni 1, quindi vai a +∞, ma un passo su due torni indietro.'],
 ['fig', figPenelope(), 'A sinistra sale senza essere crescente. A destra va a 0 senza scegliere un lato.'],
 ['h', 'Mito 2: se va a 0⁺, prima o poi decresce'],
 ['p', 'Falso per lo stesso motivo. (2 + (−1)^n)/n è sempre positiva e va a 0, ma vale 3/n sui pari e 1/n sui dispari: da n = 9 a n = 10 passa da 1/9 a 3/10, cioè sale.'],
 ['h', 'Mito 3: se è limitata, ha limite'],
 ['p', 'Falso: (−1)^n. Limitata vuol dire «non scappa», non «si ferma». Il contrario invece è quasi vero: se ha limite <b>finito</b>, è limitata.'],
 ['h', 'Mito 4: se va a 0 e non è mai 0, va a 0⁺ o a 0⁻'],
 ['p', 'Falso: (−1)^n/n va a 0 cambiando lato infinite volte. Non è né 0⁺ né 0⁻.'],
 ['tab', ['frase', 'vera?', 'esempio da ricordare'], [['a_n → +∞ ⇒ crescente', 'no', '+2, −1, +2, −1, …'], ['a_n → 0⁺ ⇒ decrescente', 'no', '(2 + (−1)^n)/n'], ['limitata ⇒ ha limite', 'no', '(−1)^n'], ['a_n → 0, a_n ≠ 0 ⇒ 0⁺ o 0⁻', 'no', '(−1)^n/n'], ['limite finito ⇒ limitata', '<b>sì</b>', ''], ['non limitata sopra ⇒ va a +∞', 'no', 'n sui pari, 0 sui dispari']]],
 ['int', 'L’ultima riga non è nella lista della lezione: la aggiungo perché è il mito 1 girato al contrario, e capita nei test a crocette.'],
 ['p', 'Perché la quinta è vera? Prendi ε = 1: da n₀ in poi i termini stanno fra L − 1 e L + 1. Prima di n₀ sono in numero finito, e un numero finito di termini ha sempre un massimo e un minimo. Metti insieme i due pezzi e trovi M.'],
 ['es', 'smontare una frase nuova (costruito)', '«Se a_n ≤ b_n per ogni n e b_n → 0, allora a_n → 0». Vera?', ['Cerco una successione che stia sotto e faccia altro.', 'b_n = 1/n e a_n = −7: la disuguaglianza c’è.', 'a_n → −7, non a 0.'], 'Falsa. Stare sotto non basta: può scappare verso il basso. Servirà una barriera da ciascun lato.'],
 ['err', 'Provare a dimostrare una frase falsa perché «si vede dal grafico». Prima di dimostrare, spendi un minuto a cercare un controesempio con (−1)^n: è l’ingrediente di quasi tutti.'],
 ['idea', 'Il limite dice dove vai a finire, non <b>come</b> ci vai. Monotonia, segno e velocità sono informazioni in più, da controllare a parte.'],
 ['ricorda', ['La tela di Penelope.', 'L’esempio per 0⁺ senza decrescere.', 'Limitata e limite: quale freccia è vera.', '(−1)^n/n e i lati di 0.', 'Perché limite finito implica limitata.']],
 ['prova', [['Una successione crescente che va a −∞ esiste?', 'No: cresce, quindi resta sempre ≥ a₀.'], ['Trova una limitata, non monotona, che ha limite.', '(−1)^n/n: limitata, salta di segno, tende a 0.'], ['Se |a_n| → 0, a_n → 0?', 'Sì: −ε ≤ a_n ≤ ε è la stessa cosa di |a_n| ≤ ε.']]]
] },

'l17-1': { domanda: 'Dato ε, come trovi n₀ in pratica?', pezzi: [
 ['p', 'Risolvi una disequazione al contrario. Scrivi quello che vuoi, |a_n − L| ≤ ε, e ricavi per quali n è vero. La soglia che trovi è n₀. Tutto qui: la definizione, quando la usi, diventa un esercizio di algebra.'],
 ['h', 'Il caso modello: 1/n → 0'],
 ['passi', 'Dimostrazione', [['fisso ε > 0', 'non lo scelgo io: deve andare bene qualunque'], ['voglio −ε ≤ 1/n ≤ ε', 'è la definizione con L = 0'], ['la parte sinistra è gratis', '1/n è positivo'], ['1/n ≤ ε &nbsp; ⇔ &nbsp; n ≥ 1/ε', 'ecco la soglia'], ['n₀ = [1/ε] + 1', 'n₀ deve essere un intero: prendo il primo dopo 1/ε']]],
 ['f', '[x] = parte intera di x', [['[3,7] = 3', 'il più grande intero che non supera x'], ['[x] + 1', 'è sempre maggiore di x']]],
 ['fig', figUnoSuN(), 'Con ε = 0,2 serve n ≥ 5: dal quinto punto in poi sono tutti nella striscia. La formula [1/ε] + 1 dà 6, che va bene lo stesso.'],
 ['p', 'Lo stesso ragionamento vale con un esponente: per ogni α > 0, n^α → +∞ e 1/n^α → 0. Per il primo, n^α ≥ R vale quando n ≥ R^{1/α}.'],
 ['h', 'Non cercare il più piccolo'],
 ['p', 'Serve una soglia che funzioni, non la migliore. Questo ti lascia libero di <b>semplificare per eccesso</b>: sostituisci |a_n − L| con qualcosa di più grande e più semplice. Se è piccolo quello, lo è anche l’originale.'],
 ['es', 'una frazione (costruito)', 'Dimostra con la definizione che (3n + 2)/(n + 4) → 3.', ['(3n + 2)/(n + 4) − 3 = (3n + 2 − 3n − 12)/(n + 4) = −10/(n + 4).', 'Voglio 10/(n + 4) ≤ ε. Semplifico: 10/(n + 4) ≤ 10/n.', 'Basta 10/n ≤ ε, cioè n ≥ 10/ε.'], 'n₀ = [10/ε] + 1. Prova: con ε = 1/100 viene 1001; la soglia più piccola sarebbe 996, ma non serve saperlo.'],
 ['p', 'Il primo passaggio, calcolare a_n − L e semplificare, è quello che risolve l’esercizio. Se dopo la sottrazione non si cancella il pezzo più grosso, probabilmente il limite L è sbagliato.'],
 ['err', 'Maggiorare dalla parte sbagliata. Se scrivi 10/(n + 4) ≥ 10/(5n) e chiedi 10/(5n) ≤ ε, non hai dimostrato niente: il pezzo piccolo è piccolo, ma il tuo sta sopra.'],
 ['err', 'Dimenticare di <b>girare</b> la disequazione con i reciproci: 1/n ≤ ε diventa n ≥ 1/ε. Fra numeri positivi, passare al reciproco inverte il verso.'],
 ['h', 'Quando si usa davvero'],
 ['p', 'Gli attrezzi per i limiti, dice la prof, sono tre: la definizione, i teoremi algebrici, i criteri di confronto. La definizione serve per i mattoni di partenza come 1/n, e quando il testo la chiede. Per tutto il resto ci sono gli altri due.'],
 ['ricorda', ['Prima riga: fissato ε > 0.', 'Calcola a_n − L e semplifica.', 'Risolvi rispetto a n.', 'Che cos’è la parte intera e perché + 1.', 'Si può maggiorare, dalla parte giusta.']],
 ['prova', [['1/n² → 0: con ε = 1/10000 quale n₀?', '100: 1/n² ≤ 1/10000 dà n² ≥ 10000.'], ['√n → +∞: dato R, quale soglia?', 'n ≥ R². Per esempio n₀ = [R²] + 1.'], ['Se ε diventa più piccolo, il vecchio n₀ va ancora bene?', 'In generale no: n₀ dipende da ε e cresce.']]]
] },

'l17-2': { domanda: 'Quanto fa +∞ − ∞?', pezzi: [
 ['p', 'Dipende. (n + 5) − n fa 5. n² − n va a +∞. n − n² va a −∞. In tutti e tre i casi stai sottraendo due cose che vanno a +∞, e il risultato cambia. Per questo si chiama <b>forma indeterminata</b>: sapere i due limiti non basta.'],
 ['fig', figIndet(), 'Tre volte «+∞ meno ∞», tre destini.'],
 ['h', 'Quando i limiti si comportano bene'],
 ['p', 'Se a_n → ℓ₁ e b_n → ℓ₂ (numeri, o anche ±∞), le operazioni passano al limite.'],
 ['f', 'a_n + b_n → ℓ₁ + ℓ₂, &nbsp; a_n · b_n → ℓ₁ · ℓ₂, &nbsp; ' + fr('a_n', 'b_n') + ' → ' + fr('ℓ₁', 'ℓ₂'), [['ipotesi', 'a_n e b_n hanno limite <b>tutte e due</b>'], ['tranne', 'quando il risultato è una forma indeterminata']]],
 ['p', 'Con gli infiniti si può fare molto. Il senso è quasi sempre quello che ti aspetti:'],
 ['tab', ['operazione', 'risultato'], [['+∞ + ℓ, &nbsp; +∞ + ∞', '+∞'], ['ℓ · (+∞) con ℓ ≠ 0', '+∞ o −∞, secondo il segno di ℓ'], ['(+∞) · (−∞)', '−∞'], ['ℓ/(+∞), &nbsp; ℓ/(−∞)', '0'], ['+∞/ℓ con ℓ ≠ 0', '±∞, secondo il segno di ℓ']]],
 ['h', 'Le forme indeterminate'],
 ['f', '+∞ − ∞, &nbsp;&nbsp; 0 · (±∞), &nbsp;&nbsp; ' + fr('±∞', '±∞') + ', &nbsp;&nbsp; ' + fr('0', '0') + ', &nbsp;&nbsp; ' + fr('ℓ', '0'), [['0 e ∞', 'sono limiti, non numeri: 0 è «qualcosa che va a 0»'], ['ℓ/0', 'anche con ℓ ≠ 0: il guaio è il segno del denominatore']]],
 ['p', 'Gli esempi della lezione. Per 0 · ∞: n² · 1/n = n → +∞, invece n² · 1/n³ = 1/n → 0. Per ℓ/0: dividere per 1/n o per (−1)^n/n è molto diverso, perché il secondo cambia segno e il quoziente non ha limite.'],
 ['p', '«Indeterminata» non vuol dire «non esiste». Vuol dire: questo teorema non risponde, <b>cambia metodo</b>. Di solito si trasforma l’espressione finché la forma sparisce.'],
 ['es', 'togliere una forma indeterminata (costruito)', 'Calcola lim (n + 1)²/n − n.', ['Così com’è: +∞ − ∞, non si può concludere.', '(n² + 2n + 1)/n − n = n + 2 + 1/n − n.', 'n si cancella e resta 2 + 1/n.'], 'Il limite è 2. Prima ho fatto i conti, <b>poi</b> il limite.'],
 ['err', 'Usare il teorema al contrario. Se a_n + b_n ha limite, non è detto che a_n e b_n ce l’abbiano: (−1)^n + (−(−1)^n) = 0 sempre, e i due addendi non hanno limite.'],
 ['idea', 'Prima di toccare un limite, sostituisci a mente e guarda che forma esce. Se non è nella lista nera, hai finito in una riga.'],
 ['ricorda', ['Le operazioni passano al limite, se i due limiti esistono.', 'La lista delle forme indeterminate.', 'Che cosa vuol dire «indeterminata».', 'Due esempi diversi di 0 · ∞.', 'Perché ℓ/0 è un problema di segno.']],
 ['prova', [['−∞ − ∞ è indeterminata?', 'No: fa −∞.'], ['Due successioni che vanno a +∞ con rapporto che tende a 7?', '7n e n.'], ['0/(+∞)?', '0: non è indeterminata. Un numeratore piccolo diviso per uno enorme.']]]
] },

'l17-3': { domanda: 'Come trovi il limite di (−1)^n/n, che non smette mai di saltare?', pezzi: [
 ['p', 'Lo accompagni in caserma. Da una parte 1/n, dall’altra −1/n: la nostra successione sta sempre in mezzo. I due carabinieri vanno tutti e due a 0, e chi è in mezzo non ha scelta.'],
 ['fig', figCarab(), 'Non serve sapere come salta: basta che resti fra le due curve.'],
 ['h', 'Confronto a tre (carabinieri)'],
 ['f', 'a_n ≤ b_n ≤ c_n definitivamente, &nbsp; a_n → ℓ, &nbsp; c_n → ℓ &nbsp; ⇒ &nbsp; b_n → ℓ', [['stesso ℓ', 'se i due carabinieri vanno in posti diversi non puoi concludere'], ['b_n', 'il limite di b_n non va supposto: <b>lo ottieni</b>']]],
 ['passi', 'Dimostrazione con ℓ reale', [['fisso ε > 0', ''], ['per n ≥ n₁: &nbsp; a_n ≥ ℓ − ε', 'a_n → ℓ'], ['per n ≥ n₂: &nbsp; c_n ≤ ℓ + ε', 'c_n → ℓ'], ['per n ≥ max{n₁, n₂}: &nbsp; ℓ − ε ≤ a_n ≤ b_n ≤ c_n ≤ ℓ + ε', 'le due cose valgono insieme'], ['b_n → ℓ', 'è la definizione']]],
 ['h', 'Confronto a due'],
 ['p', 'Per i limiti <b>infiniti</b> basta un carabiniere, che spinge dalla parte giusta.'],
 ['f', 'a_n ≥ b_n definitivamente e b_n → +∞ &nbsp; ⇒ &nbsp; a_n → +∞<br>a_n ≤ b_n definitivamente e b_n → −∞ &nbsp; ⇒ &nbsp; a_n → −∞', [['perché', 'fissato R, da un certo punto a_n ≥ b_n ≥ R']]],
 ['p', 'Dall’altra parte non dice niente: stare <b>sotto</b> a qualcosa che va a +∞ non è un’informazione. Anche la costante 0 sta sotto n.'],
 ['h', 'Prima conquista: a^n'],
 ['p', 'Qui torna Bernoulli dal blocco 1: (1 + x)^n ≥ 1 + nx per x ≥ −1.'],
 ['passi', 'a^n per ogni base positiva', [['a > 1: &nbsp; a^n = (1 + (a − 1))^n ≥ 1 + n(a − 1)', 'Bernoulli con x = a − 1, che è positivo'], ['1 + n(a − 1) → +∞', 'è una retta che sale'], ['a^n → +∞', 'confronto a due'], ['0 < a < 1: &nbsp; a = 1/b con b > 1', 'mi riporto al caso di prima'], ['a^n = 1/b^n → 0', 'teorema algebrico: 1/(+∞)']]],
 ['es', 'un carabiniere con il coseno (costruito)', 'Calcola lim (2n + cos n)/n.', ['Riscrivo: 2 + (cos n)/n.', '−1 ≤ cos n ≤ 1, quindi −1/n ≤ (cos n)/n ≤ 1/n.', 'I due lati vanno a 0, quindi (cos n)/n → 0.'], 'Il limite è 2. cos n da solo non ha limite, ma diviso per n non dà più fastidio.'],
 ['err', 'Usare i carabinieri con limiti diversi. Da −1 ≤ sen n ≤ 1 non segue niente: i due lati vanno a −1 e a 1.'],
 ['idea', 'Quando vedi sen, cos, (−1)^n o arctg, pensa subito «sono limitati»: li chiudi fra due costanti e guardi che cosa li moltiplica.'],
 ['ricorda', ['Enunciato dei carabinieri e l’ipotesi dello stesso limite.', 'Dove si usa il massimo fra n₁ e n₂.', 'Confronto a due: per quali limiti serve.', 'Il limite di a^n nei due casi.', 'Come entra Bernoulli.']],
 ['prova', [['n + 3 sen n?', '+∞: n + 3 sen n ≥ n − 3, che va a +∞.'], ['(−1/2)^n?', '0: sta fra −(1/2)^n e (1/2)^n.'], ['Se 0 ≤ a_n ≤ 5, a_n ha limite?', 'Non è detto: sai solo che è limitata.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
