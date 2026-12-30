/* Teoria del Blocco 7 di Analisi, prima parte · lezioni 41-43 della prof.ssa Ghisi (serie: definizioni, criteri, confronto asintotico).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b7_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function rett(x, y, w, h, c, p) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (p ? c : 'none') + '"' + (p ? ' fill-opacity="0.25"' : '') + ' stroke="' + c + '" stroke-width="2"/>'; }
function somme(f, da, a, c) { var q = [], S = 0, n; for (n = da; n <= a; n++) { S += f(n); q.push([n, S, c, 0, 4]); } return q; }
function figTre() { return D.piano({ w: 330, h: 220, alt: 'Tre successioni di somme parziali: una si ferma a 2, una cresce sempre, una salta fra 1 e 0.', x: [-0.8, 10.5], y: [-0.8, 5.4], nx: 'n', ny: 'S', seg: [[0, 2, 9.6, 2, C.mu, 1]], punti: somme(function (n) { return M.pow(0.5, n); }, 0, 9, C.ok).concat(somme(function (n) { return n / 6; }, 0, 7, C.d), somme(function (n) { return n % 2 ? -1 : 1; }, 0, 9, C.s)), testi: [[3, 4.2, 'diverge', { c: C.d, b: 1 }], [7.3, 2.3, 'converge', { c: C.ok, b: 1 }], [5.6, 0.38, 'indeterminata', { c: C.s, b: 1 }]] }); }
function figProd() {
 var h = rett(70, 34, 110, 52, C.ok, 1) + rett(180, 34, 110, 52, C.d, 1) + rett(70, 86, 110, 52, C.d, 1) + rett(180, 86, 110, 52, C.ok, 1);
 h += s(125, 24, 'a₀', { a: 'middle', b: 1 }) + s(235, 24, 'a₁', { a: 'middle', b: 1 }) + s(46, 65, 'b₀', { a: 'middle', b: 1 }) + s(46, 117, 'b₁', { a: 'middle', b: 1 });
 h += s(125, 65, 'a₀b₀', { a: 'middle' }) + s(235, 65, 'a₁b₀', { a: 'middle' }) + s(125, 117, 'a₀b₁', { a: 'middle' }) + s(235, 117, 'a₁b₁', { a: 'middle' });
 h += s(70, 162, 'verde: i soli prodotti a_k·b_k', { c: C.ok, g: 13 });
 return T.svg(334, 174, 'Rettangolo di lati a0 più a1 e b0 più b1: i prodotti con lo stesso indice coprono solo due riquadri su quattro.', h);
}
function figGeo() {
 var h = '', x = 16, w = 150, i, c = [C.p, C.ok, C.s, C.d, C.p, C.ok], t = ['1', '1/2', '1/4', '1/8'];
 for (i = 0; i < 6; i++) { h += '<rect x="' + x + '" y="46" width="' + w + '" height="40" fill="' + c[i] + '" fill-opacity="0.3" stroke="' + c[i] + '" stroke-width="1.5"/>'; if (i < 3) h += s(x + w / 2, 71, t[i], { a: 'middle', b: 1 }); x += w; w /= 2; }
 h += L(16, 100, 316, 100, C.mu, 1.5) + L(16, 95, 16, 105, C.mu, 1.5) + L(166, 95, 166, 105, C.mu, 1.5) + L(316, 95, 316, 105, C.mu, 1.5) + s(16, 122, '0', { a: 'middle' }) + s(166, 122, '1', { a: 'middle' }) + s(316, 122, '2', { a: 'middle', b: 1 });
 return T.svg(334, 134, 'Segmenti lunghi 1, un mezzo, un quarto e così via, uno dopo l’altro: riempiono il tratto da 0 a 2.', h);
}
function figTel() {
 var h = '', t = [['b₁', 'b₀'], ['b₂', 'b₁'], ['b₃', 'b₂'], ['b₄', 'b₃']], i, X;
 for (i = 0; i < 4; i++) { X = 10 + i * 80; h += rett(X, 34, 72, 44, C.mu, 0) + s(X + 18, 61, t[i][0], { a: 'middle', b: 1, c: i === 3 ? C.ok : C.t }) + s(X + 36, 61, '−', { a: 'middle' }) + s(X + 54, 61, t[i][1], { a: 'middle', b: 1, c: i ? C.t : C.ok }); if (i < 3) h += '<path d="M' + (X + 18) + ' 84 Q' + (X + 76) + ' 118 ' + (X + 134) + ' 84" fill="none" stroke="' + C.d + '" stroke-width="2"/>'; }
 h += s(167, 22, 'S₃ = a₀ + a₁ + a₂ + a₃', { a: 'middle', b: 1 }) + s(167, 128, 'si cancellano: resta b₄ − b₀', { a: 'middle', c: C.ok, b: 1 });
 return T.svg(334, 140, 'Quattro termini di una serie telescopica: i pezzi interni si cancellano a coppie, restano b4 e meno b0.', h);
}
function figCN() { var q = somme(function (n) { return M.log(1 + 1 / n); }, 1, 20, C.d), n; for (n = 1; n <= 20; n++) q.push([n, M.log(1 + 1 / n), C.p, 0, 3.5]); return D.piano({ w: 330, h: 210, alt: 'I termini log di 1 più 1 su n vanno a zero, ma le loro somme continuano a crescere.', x: [-1.2, 22], y: [-0.5, 3.6], nx: 'n', ny: '', punti: q, testi: [[1, 3.15, 'somme S_n: vanno a +∞', { c: C.d, b: 1 }], [9, 0.45, 'termini a_n: vanno a 0', { c: C.p, b: 1 }]] }); }
function figConf() { var a = somme(function (n) { return M.pow(0.6, n) / (1 + n * 0.4); }, 0, 12, C.p), b = somme(function (n) { return M.pow(0.6, n); }, 0, 12, C.ok); return D.piano({ w: 330, h: 210, alt: 'Le somme più piccole crescono restando sotto le più grandi, che non superano il loro limite.', x: [-0.8, 14], y: [-0.4, 3.2], nx: 'n', ny: '', seg: [[0, 2.5, 13, 2.5, C.mu, 1]], punti: a.concat(b), testi: [[4, 2.72, 'il tetto: somma dei b_n', { b: 1 }], [7.5, 2.1, 'somme dei b_n', { c: C.ok, b: 1 }], [7.5, 1.3, 'somme degli a_n', { c: C.p, b: 1 }]] }); }
function figL() { var h = L(24, 60, 160, 60, C.ok, 5) + L(160, 60, 312, 60, C.d, 5) + '<circle cx="160" cy="60" r="7" fill="' + C.s + '"/>' + L(24, 52, 24, 68, C.ok, 2); h += s(24, 88, '0', { a: 'middle' }) + s(160, 88, '1', { a: 'middle', b: 1 }) + s(92, 42, 'converge', { a: 'middle', c: C.ok, b: 1 }) + s(238, 42, 'diverge a +∞', { a: 'middle', c: C.d, b: 1 }) + s(160, 112, 'qui il criterio non dice niente', { a: 'middle', c: C.s, b: 1 }) + s(306, 88, 'L', { b: 1 }); return T.svg(334, 124, 'Asse dei valori del limite L: sotto 1 la serie converge, sopra 1 diverge, in 1 non si sa.', h); }
function figFascia() { var q = [], n, l = 2; for (n = 1; n <= 20; n++) q.push([n, (2 * n * n * n + n * n) / (n * n * n + 4), n > 2 ? C.ok : C.d, 0, 4]); return D.piano({ w: 330, h: 210, alt: 'Il quoziente fra a_n e b_n entra nella fascia fra metà di l e tre mezzi di l e non ne esce più.', x: [-1.6, 22], y: [-0.4, 3.9], nx: 'n', ny: '', ty: [[1, 'l/2'], [2, 'l'], [3, '3l/2']], aree: [{ f: function () { return 3; }, g: function () { return 1; }, da: 0, a: 21, c: C.ok }], seg: [[0, 2, 21, 2, C.mu, 1]], punti: q, testi: [[4, 3.3, 'da un certo n in poi sta qui', { c: C.ok, b: 1 }], [8, 0.4, 'punti: a_n/b_n', { b: 1 }]] }); }
function figArm() { return D.piano({ w: 330, h: 220, alt: 'Somme di 1 su n, che crescono sempre, e somme di 1 su n al quadrato, che restano sotto 2.', x: [-1.2, 22], y: [-0.4, 4.3], nx: 'n', ny: '', ty: [[2, '2']], seg: [[0, 2, 21, 2, C.mu, 1]], punti: somme(function (n) { return 1 / n; }, 1, 20, C.d).concat(somme(function (n) { return 1 / n / n; }, 1, 20, C.ok)), testi: [[3, 3.5, 'Σ 1/n diverge', { c: C.d, b: 1 }], [9, 0.95, 'Σ 1/n² converge', { c: C.ok, b: 1 }]] }); }
function figScala() { var h = '', t = ['(log n)^a', 'n^a', 'a^n, a > 1', 'n!', 'n^n'], c = [C.mu, C.p, C.ok, C.s, C.d], i; for (i = 0; i < 5; i++) h += rett(12 + i * 46, 150 - i * 34, 122, 28, c[i], 1) + s(73 + i * 46, 169 - i * 34, t[i], { a: 'middle', b: 1 }); h += s(12, 24, 'più in alto = più veloce', { g: 13 }); return T.svg(334, 188, 'Scala delle velocità: logaritmi, potenze, esponenziali, fattoriale, n alla n.', h); }

SITO.teoria('analisi', 'b7', {
'l41': { filo: 'Sommare infiniti numeri sembra impossibile. Il trucco: ti fermi dopo n termini, guardi quanto fa, e poi chiedi dove va quel totale. Una <b>serie</b> è una successione travestita, quindi tutto quello che sai sui limiti continua a servire.' },
'l42': { filo: 'Quasi mai si riesce a calcolare la somma. Però si può sapere <b>se esiste</b>. Qui arrivano i primi attrezzi: una condizione per scartare in un secondo, il confronto, la radice e il rapporto.' },
'l43': { filo: 'Il <b>confronto asintotico</b> è il criterio che userai di più: guardi solo chi comanda per n grande e butti il resto. Serve un catalogo di serie note con cui confrontare: qui lo costruisci.' },

'l41-1': { domanda: 'Che cosa vuol dire sommare infiniti numeri?', pezzi: [
 ['p', 'Hai una successione a₀, a₁, a₂, … e vuoi sommarla tutta. Non puoi fare infinite addizioni. Puoi però tenere un <b>totale provvisorio</b>, come lo scontrino che cresce a ogni prodotto, e chiederti a che cosa tende.'],
 ['f', 'S_n = a₀ + a₁ + … + a_n = Σ_{k=0}^{n} a_k', [['a_k', 'il termine generale: quello che aggiungi al passo k'], ['S_n', 'la somma parziale: il totale fino a n']]],
 ['p', 'La serie Σ a_k è, per definizione, lo studio del limite di S_n. Ci sono quattro esiti e nessun altro.'],
 ['tab', ['limite di S_n', 'la serie'], [['esiste finito, S', 'converge, e S è la sua somma'], ['+∞', 'diverge a +∞'], ['−∞', 'diverge a −∞'], ['non esiste', 'è indeterminata']]],
 ['fig', figTre(), 'Attenzione: i punti sono i totali S_n, non i termini a_n.'],
 ['passi', 'I due esempi di lezione', [['0 + 1 + 2 + … + n ≥ n → +∞', 'Σ k diverge a +∞'], ['1 − 1 + 1 − 1 + …: S_{2n} = 1', 'sui pari il totale è sempre 1'], ['S_{2n+1} = 0', 'sui dispari è sempre 0'], ['due limiti diversi', 'Σ (−1)^k è indeterminata: non «fa 1/2» e non «fa 0»']]],
 ['p', 'Si può partire anche da un altro indice: Σ_{k≥3} a_k somma solo da a₃ in poi. Il nome dell’indice non conta: k, n o m sono la stessa cosa.'],
 ['h', 'Dai totali ai termini'],
 ['f', 'a_n = S_n − S_{n−1}, per n ≥ 1', [['perché', 'il totale di oggi meno il totale di ieri è quello che hai aggiunto oggi']]],
 ['es', 'dai totali alla serie (costruito)', 'Le somme parziali sono S_n = (3n + 1)/(n + 2), n ≥ 0. Trova la somma e il termine generale.', ['S_n → 3: la serie converge e ha somma 3.', 'a₀ = S₀ = 1/2.', 'Per n ≥ 1: a_n = (3n + 1)/(n + 2) − (3n − 2)/(n + 1) = 5/((n + 1)(n + 2)).'], 'Somma 3. Nota che a₀ va trovato a parte: la formula in n = 0 darebbe 5/2.'],
 ['err', 'Confondere il limite di a_n con quello di S_n. Nell’esempio a_n → 0 e S_n → 3. «Converge a 3» si dice della serie; il termine generale va per conto suo.'],
 ['err', 'Pensare «non converge, quindi diverge». Manca un caso: può essere indeterminata.'],
 ['ricorda', ['Definizione di S_n.', 'I quattro esiti.', 'Perché Σ (−1)^k è indeterminata.', 'La formula che da S_n riporta ad a_n.', 'La differenza fra a_n → 0 e S_n → S.']],
 ['prova', [['S_n = n/(n + 1): somma?', '1.'], ['Σ_{k≥0} 5?', 'S_n = 5(n + 1) → +∞: diverge.'], ['S_n = (−1)^n/(n + 1)?', 'S_n → 0: converge, con somma 0.']]]
] },

'l41-2': { domanda: 'Con le serie valgono le stesse regole delle somme normali?', pezzi: [
 ['p', 'Alcune sì, una no. Il criterio è semplice: una regola vale se passa per i totali S_n e poi per i limiti.'],
 ['f', 'Σ c·a_k = c·Σ a_k     Σ (a_k + b_k) = Σ a_k + Σ b_k', [['prima', 'raccogli c da ogni termine: i totali diventano c·S_n'], ['seconda', 'i totali si sommano; è lecita se la scritta a destra ha senso']]],
 ['p', 'Quando la seconda è lecita? A lezione: a meno che non siano <b>entrambe indeterminate</b>, o una a +∞ e l’altra a −∞. In quei casi a destra c’è qualcosa come +∞ − ∞, che non vuol dire niente.'],
 ['int', 'La versione da usare negli esercizi, che non sbaglia mai: puoi spezzare se <b>almeno una delle due serie converge</b>. Allora la serie intera fa quello che fa l’altra. Se una è indeterminata e l’altra diverge, la scritta a destra non è un numero: lì vanno guardati i totali. E se c = 0, la serie Σ 0·a_k vale 0 anche quando Σ a_k diverge.'],
 ['h', 'Il prodotto no'],
 ['f', 'Σ a_k·b_k non è (Σ a_k)·(Σ b_k)', [['già con due termini', '(a₀ + a₁)(b₀ + b₁) contiene anche a₀b₁ e a₁b₀']]],
 ['fig', figProd(), 'Il prodotto delle somme è tutto il rettangolo. La somma dei prodotti è solo il verde.'],
 ['h', 'I primi termini non decidono'],
 ['p', 'Se cambi, togli o aggiungi un numero <b>finito</b> di termini, da un certo punto in poi i totali cambiano tutti della stessa quantità. Quindi il comportamento resta quello; può cambiare la somma. Per questo nei criteri basta che le ipotesi valgano «da un certo n in poi».'],
 ['es', 'spezzare al contrario (costruito)', 'a_k = 1 + 1/2^k e b_k = −1. Che cosa fanno Σ a_k, Σ b_k e Σ (a_k + b_k)?', ['Σ b_k: totali −(n + 1) → −∞.', 'Σ a_k: ogni termine è maggiore di 1, totali → +∞.', 'a_k + b_k = 1/2^k: i totali sono 1, 3/2, 7/4, … → 2.'], 'La somma converge a 2, le due serie separate divergono. Spezzando avresti trovato +∞ − ∞.'],
 ['err', 'Scrivere Σ (a_k + b_k) = Σ a_k + Σ b_k prima di sapere come vanno i due pezzi. L’uguaglianza è una <b>conclusione</b>: prima studi i pezzi, poi la scrivi.'],
 ['idea', 'Se la serie parte da k = 1 e vuoi farla partire da 0, aggiungi e togli il termine a₀: Σ_{k≥1} a_k = Σ_{k≥0} a_k − a₀. Tornerà utile con la geometrica.'],
 ['ricorda', ['Quando una somma si può spezzare.', 'Che cosa succede moltiplicando per c.', 'Il controesempio con due termini per il prodotto.', 'Che cosa cambia se modifichi 1000 termini.', 'Come si aggiusta l’indice di partenza.']],
 ['prova', [['Σ a_k = 3, Σ b_k = 5: Σ (2a_k − b_k)?', '6 − 5 = 1.'], ['Σ a_k converge, Σ b_k indeterminata: la somma?', 'Indeterminata.'], ['Σ_{k≥0} a_k = 7 e a₀ = 2: Σ_{k≥1} a_k?', '5.']]]
] },

'l41-3': { domanda: 'Perché 1 + 1/2 + 1/4 + 1/8 + … fa 2?', pezzi: [
 ['p', 'Cammini verso un muro distante 2 metri: fai 1 metro, poi metà di quello che resta, poi ancora metà. Non arrivi mai oltre 2, e ti avvicini quanto vuoi. È la <b>serie geometrica</b> di ragione 1/2.'],
 ['fig', figGeo(), 'Ogni pezzo è metà del precedente e copre metà dello spazio che manca.'],
 ['passi', 'La formula dei totali', [['S_n = 1 + a + a² + … + a^n', ''], ['a·S_n = a + a² + … + a^{n+1}', 'moltiplico tutto per a'], ['S_n − a·S_n = 1 − a^{n+1}', 'sottraggo: resta solo il primo e l’ultimo'], ['S_n = (1 − a^{n+1})/(1 − a)', 'divido: serve a ≠ 1']]],
 ['p', 'A lezione la formula è quella dimostrata a inizio corso per induzione. Questa è una strada più rapida per ricostruirla.'],
 ['tab', ['ragione', 'che cosa fa a^{n+1}', 'la serie Σ_{n≥0} a^n'], [['|a| < 1', 'va a 0', 'converge a 1/(1 − a)'], ['a = 1', 'S_n = n + 1', 'diverge a +∞'], ['a > 1', 'va a +∞', 'diverge a +∞'], ['a = −1', 'S_n vale 1, 0, 1, 0, …', 'indeterminata'], ['a < −1', 'pari e dispari vanno a infiniti opposti', 'indeterminata']]],
 ['f', 'Σ_{n=m}^{∞} a^n = a^m/(1 − a), se |a| < 1', [['come leggerla', 'primo termine diviso 1 meno la ragione'], ['m = 0', 'torna 1/(1 − a)'], ['m = 1', 'a/(1 − a)']]],
 ['p', '«Primo termine diviso 1 meno la ragione» è la frase da tenere: funziona per qualunque partenza e qualunque costante davanti.'],
 ['es', 'due conti (costruito)', '1) Σ_{n≥1} 3^{n+1}/4^n.   2) Scrivi 0,272727… come frazione.', ['1) Primo termine: 9/4. Ragione: 3/4. Somma (9/4)/(1/4) = 9.', '2) 27/100 + 27/100² + …: primo termine 27/100, ragione 1/100.', '(27/100)/(99/100) = 27/99 = 3/11.'], '9 e 3/11.'],
 ['err', 'Usare 1/(1 − a) quando la serie parte da n = 1. Per Σ_{n≥1} (1/2)^n verrebbe 2, ma il totale è 1: manca il termine n = 0, che vale 1.'],
 ['err', 'Usare la formula senza controllare |a| < 1. Per a = 2 darebbe −1, come somma di numeri positivi. La formula dà sempre un numero: sei tu che devi sapere se ha senso.'],
 ['ricorda', ['La dimostrazione con a·S_n.', 'I cinque casi della ragione.', 'La somma partendo da m.', 'La frase «primo termine diviso…».', 'Come si riconosce la ragione in 2^{3n}/9^n.']],
 ['prova', [['Σ_{n≥0} (−1/3)^n?', '1/(4/3) = 3/4.'], ['Σ_{n≥2} 1/2^n?', '(1/4)/(1/2) = 1/2.'], ['Σ_{n≥0} 2^{3n}/9^n?', 'Ragione 8/9: somma 9.']]]
] },

'l41-4': { domanda: 'Che cosa succede se i termini si cancellano a vicenda?', pezzi: [
 ['p', 'Pensa a un cannocchiale che si chiude: tanti tubi, ma alla fine vedi solo il primo e l’ultimo. Una serie è <b>telescopica</b> quando ogni termine è la differenza di due valori consecutivi della stessa successione.'],
 ['f', 'a_k = b_{k+1} − b_k  ⟹  S_n = b_{n+1} − b₀', [['b_k', 'una successione che devi trovare tu'], ['S_n', 'ultimo meno primo']]],
 ['fig', figTel(), 'Ogni b interno compare due volte, con segni opposti.'],
 ['p', 'Quindi la serie converge se e solo se b_n ha limite finito l, e la somma è l − b₀. Se b_n va a +∞ o a −∞ la serie diverge allo stesso modo; se b_n non ha limite, è indeterminata.'],
 ['tab', ['forma', 'partenza', 'totale S_n'], [['a_k = b_{k+1} − b_k', 'k = 0', 'b_{n+1} − b₀'], ['a_k = b_k − b_{k−1}', 'k = 1', 'b_n − b₀'], ['a_k = b_{k−1} − b_k', 'k = 1', 'b₀ − b_n']]],
 ['p', 'Nella terza il segno è girato: se b_n → +∞, la serie va a −∞. Non serve imparare la tabella: scrivi i primi tre termini e guarda che cosa resta.'],
 ['passi', 'I due esempi di lezione', [['log(1 + 1/k) = log(k + 1) − log k', 'proprietà dei logaritmi'], ['S_n = log(n + 1) − log 1 → +∞', 'Σ_{k≥1} log(1 + 1/k) diverge'], ['1/(k(k − 1)) = 1/(k − 1) − 1/k', 'metti a denominatore comune per controllare'], ['S_n = 1 − 1/n → 1', 'Σ_{k≥2} 1/(k(k − 1)) converge a 1']]],
 ['p', 'Tieni a mente questi due: nella lezione 43 diventano le basi da cui escono tutte le altre serie.'],
 ['es', 'con i dispari (costruito)', 'Σ_{k≥1} 1/((2k − 1)(2k + 1)).', ['1/(2k − 1) − 1/(2k + 1) = 2/((2k − 1)(2k + 1)): quindi davanti serve 1/2.', 'S_n = (1/2)(1 − 1/3 + 1/3 − 1/5 + … − 1/(2n + 1)).', 'S_n = (1/2)(1 − 1/(2n + 1)) → 1/2.'], 'Converge, con somma 1/2.'],
 ['int', 'Se il salto è di due posti, come in 1/k − 1/(k + 2), ai bordi restano <b>due</b> termini all’inizio e due alla fine: Σ_{k≥1} (1/k − 1/(k + 2)) = 1 + 1/2 = 3/2.'],
 ['err', 'Cancellare «tutti» i termini, compresi i bordi, e dire che la somma è 0. Il primo pezzo non ha nessuno con cui cancellarsi. Scrivi sempre S_n intero prima di fare il limite.'],
 ['ricorda', ['La forma di una telescopica.', 'Che cosa resta nei tre casi.', 'Σ log(1 + 1/k).', 'Σ 1/(k(k − 1)).', 'Che cosa cambia con un salto di due.']],
 ['prova', [['Σ_{k≥1} (1/k² − 1/(k + 1)²)?', '1.'], ['Σ_{k≥0} (√(k + 1) − √k)?', 'S_n = √(n + 1): diverge a +∞.'], ['Σ_{k≥1} (cos k − cos(k − 1))?', 'S_n = cos n − 1: non ha limite, indeterminata.']]]
] },

'l42-1': { domanda: 'Come scarto subito una serie che non può convergere?', pezzi: [
 ['p', 'Se il totale si stabilizza su un numero, quello che aggiungi deve diventare trascurabile. Se continui ad aggiungere pezzi da 0,01 non ti fermerai mai.'],
 ['f', 'Σ a_n converge  ⟹  a_n → 0', [['nome', 'condizione necessaria, CN'], ['uso', 'al contrario: se a_n non tende a 0, la serie non converge']]],
 ['passi', 'Dimostrazione', [['S_n → S, con S finito', 'è l’ipotesi: la serie converge'], ['anche S_{n−1} → S', 'è la stessa successione, spostata di un posto'], ['a_n = S_n − S_{n−1} → S − S = 0', 'la differenza ha limite 0 perché S è finito']]],
 ['p', 'Dove serve «finito»? Nell’ultimo passaggio: con S = +∞ avresti +∞ − ∞, e non potresti concludere niente.'],
 ['h', 'Il viceversa è falso'],
 ['fig', figCN(), 'I termini si spengono, il totale continua a salire. Lentamente, ma senza fermarsi.'],
 ['p', 'Σ log(1 + 1/n) è telescopica: S_n = log(n + 1) → +∞. Eppure log(1 + 1/n) → 0. Andare a 0 <b>non basta</b>: bisogna andarci abbastanza in fretta. Tutto il resto del blocco serve a capire quanto in fretta.'],
 ['tab', ['che cosa vedi', 'che cosa puoi dire'], [['a_n → 0', 'niente: devi continuare'], ['a_n → l ≠ 0', 'non converge'], ['a_n senza limite', 'non converge'], ['a_n ≥ 0 e non tende a 0', 'diverge a +∞ (si vede nella prossima pagina)']]],
 ['es', 'tre scarti (costruito)', 'Σ n·sen(1/n),   Σ (−1)^n n/(n + 1),   Σ 1/√n.', ['n·sen(1/n) → 1 ≠ 0: non converge; i termini sono positivi, quindi diverge a +∞.', '|(−1)^n n/(n + 1)| → 1: il termine non può tendere a 0. Non converge.', '1/√n → 0: la CN è verificata, quindi per ora non sai niente.'], 'Due scartate in una riga. La terza va studiata con altri criteri (e diverge).'],
 ['idea', 'Con i segni alterni guarda il modulo: a_n → 0 se e solo se |a_n| → 0. Ti eviti di ragionare su pari e dispari.'],
 ['err', 'Scrivere «a_n → 0, quindi converge per la CN». È l’errore più costoso di tutto il capitolo. La CN sa dire solo di no.'],
 ['ricorda', ['L’enunciato, con il verso giusto.', 'La dimostrazione in tre righe.', 'Il controesempio.', 'Perché serve S finito.', 'Il trucco del modulo.']],
 ['prova', [['Σ (1 + 1/n)^n?', 'a_n → e ≠ 0: diverge a +∞.'], ['Σ cos(1/n)?', 'a_n → 1: diverge a +∞.'], ['a_n → 0: può essere indeterminata?', 'Sì: a_n → 0 non esclude nessuno dei quattro esiti.']]]
] },

'l42-2': { domanda: 'Perché con i termini positivi è tutto più facile?', pezzi: [
 ['p', 'Se aggiungi solo quantità non negative, il totale non può tornare indietro. Una successione che sale ha <b>sempre</b> un limite: finito se c’è un tetto, +∞ se non c’è.'],
 ['f', 'a_n ≥ 0  ⟹  S_{n+1} = S_n + a_{n+1} ≥ S_n', [['quindi', 'la serie converge oppure diverge a +∞; mai indeterminata'], ['basta', 'che a_n ≥ 0 da un certo n in poi']]],
 ['p', 'Per questo, solo qui, si scrive Σ a_n < +∞ per dire «converge». Se i termini sono tutti ≤ 0 cambi segno: può convergere o divergere a −∞.'],
 ['h', 'Il criterio del confronto'],
 ['p', 'Se 0 ≤ a_n ≤ b_n da un certo n in poi:'],
 ['tab', ['che cosa sai', 'che cosa concludi'], [['Σ b_n converge', 'Σ a_n converge'], ['Σ a_n diverge', 'Σ b_n diverge'], ['Σ b_n diverge', 'niente su Σ a_n'], ['Σ a_n converge', 'niente su Σ b_n']]],
 ['p', 'Con i soldi: se chi spende più di te non supera un budget, neanche tu lo superi. Se tu sfori ogni limite, sfora anche lui. Gli altri due casi non dicono niente.'],
 ['fig', figConf(), 'Le somme più piccole restano sotto le più grandi, che hanno un tetto. Quindi hanno un tetto anche loro.'],
 ['passi', 'Perché funziona', [['somme degli a_n ≤ somme dei b_n', 'sommo le disuguaglianze'], ['se Σ b_n converge a B, le somme dei b_n sono ≤ B', 'crescono verso B'], ['le somme degli a_n crescono e sono ≤ B', 'successione monotona e limitata'], ['hanno limite finito', 'Σ a_n converge. L’altra riga è la stessa frase letta al contrario']]],
 ['passi', 'I due esempi di lezione', [['3^k/(5^k + k) ≤ 3^k/5^k = (3/5)^k', 'tolgo k dal denominatore: la frazione cresce'], ['Σ (3/5)^k converge', 'geometrica: converge anche la nostra'], ['log(1 + 1/√k) ≥ log(1 + 1/k)', '√k ≤ k, e il logaritmo cresce'], ['Σ log(1 + 1/k) = +∞', 'diverge anche la nostra']]],
 ['es', 'con una stima (costruito)', 'Σ_{n≥0} (2 + cos n)/3^n.', ['−1 ≤ cos n ≤ 1, quindi 1/3^n ≤ a_n ≤ 3/3^n.', 'Σ 3/3^n = 3·(3/2) = 9/2 converge: converge anche la nostra.', 'E dal basso la somma è almeno Σ 1/3^n = 3/2.'], 'Converge, con somma fra 3/2 e 9/2.'],
 ['err', 'Trovare «a_n ≤ b_n, Σ b_n diverge, quindi Σ a_n diverge». 1/2^n ≤ 1 per ogni n, e Σ 1 diverge: non hai dimostrato niente. Se esce così, hai scelto la serie di confronto sbagliata.'],
 ['idea', 'Prima di maggiorare, fai una previsione: se pensi che converga, cerca qualcosa di <b>più grande</b> che converge; se pensi che diverga, qualcosa di <b>più piccolo</b> che diverge.'],
 ['ricorda', ['Perché una serie a termini positivi ha sempre limite.', 'Le due implicazioni utili.', 'Le due inutili.', 'La dimostrazione con il tetto.', 'I due esempi di lezione.']],
 ['prova', [['Σ 1/(2^n + n²)?', '≤ 1/2^n: converge.'], ['Somme parziali di termini positivi, tutte ≤ 100?', 'Converge, con somma ≤ 100.'], ['Σ (3 + sen n)?', 'a_n ≥ 2 non tende a 0: diverge.']]]
] },

'l42-3': { domanda: 'E se dentro ci sono potenze n-esime e fattoriali?', pezzi: [
 ['p', 'Radice e rapporto chiedono la stessa cosa: «questa serie, da lontano, <b>somiglia a una geometrica</b>? Con che ragione?». La ragione è L. Se L < 1 converge, se L > 1 diverge.'],
 ['f', 'radice: ⁿ√a_n → L     rapporto: a_{n+1}/a_n → L', [['ipotesi', 'a_n ≥ 0 per la radice, a_n > 0 per il rapporto (basta da un certo n in poi)'], ['L < 1', 'Σ a_n converge'], ['L > 1, anche +∞', 'Σ a_n diverge a +∞'], ['L = 1', 'il criterio non dice niente']]],
 ['fig', figL(), 'Lo stesso schema per tutti e due i criteri.'],
 ['passi', 'Perché funziona la radice', [['L > 1: allora a_n → +∞', 'criterio della radice per le successioni; salta la CN, quindi diverge'], ['L < 1: scelgo q = (L + 1)/2', 'a metà strada: L < q < 1'], ['ⁿ√a_n ≤ q da un certo n in poi', 'perché il limite è L, più piccolo di q'], ['a_n ≤ q^n', 'elevo alla n'], ['Σ q^n converge', 'geometrica con q < 1: concludo per confronto']]],
 ['p', 'Perché non usare direttamente L? Perché ⁿ√a_n può avvicinarsi a L <b>da sopra</b>. Quel po’ di margine serve.'],
 ['h', 'Perché con L = 1 non si sa'],
 ['p', 'Σ n diverge e Σ 1/(n(n − 1)) converge, ma tutte e due hanno radice che tende a 1. Tutte le potenze di n danno 1: per loro questi criteri sono ciechi.'],
 ['tab', ['esempio di lezione', 'conto', 'esito'], [['Σ 2^n/n', 'ⁿ√: 2/ⁿ√n → 2', 'diverge'], ['Σ 2^n/n!', 'rapporto: 2/(n + 1) → 0', 'converge'], ['Σ (n^100 + n^10)/(2^n + 1)', 'ⁿ√ → 1/2', 'converge'], ['Σ n/a^n, a > 0', 'ⁿ√ → 1/a', 'converge se a > 1']]],
 ['p', 'Nell’ultimo, per 0 < a ≤ 1 il termine va a +∞: niente criterio, basta la CN.'],
 ['es', 'quale dei due (costruito)', '1) Σ ((n + 1)/(2n + 3))^n.   2) Σ (2n)!/(n!)².', ['1) Tutto è elevato alla n: radice. (n + 1)/(2n + 3) → 1/2 < 1: converge.', '2) Fattoriali: rapporto. (2n + 2)(2n + 1)/(n + 1)² → 4 > 1: diverge.'], 'Potenze n-esime: radice. Fattoriali: rapporto.'],
 ['int', 'Se il rapporto tende a L, anche la radice tende a L. Quindi se il rapporto dà 1 non provare la radice: darà 1 anche lei. Cambia criterio.'],
 ['err', 'Dire «a_{n+1}/a_n < 1 per ogni n, quindi converge». Deve essere minore di 1 il <b>limite</b>. Per log(1 + 1/n) il rapporto è sempre minore di 1, ma tende a 1, e la serie diverge.'],
 ['ricorda', ['I due enunciati.', 'Il ruolo di (L + 1)/2.', 'I due esempi con L = 1.', 'Quando scegliere l’uno o l’altro.', 'Che cosa fare se esce 1.']],
 ['prova', [['Σ n²/3^n?', 'Radice → 1/3: converge.'], ['Σ 10^n/n!?', 'Rapporto 10/(n + 1) → 0: converge.'], ['Σ (n² + 1)/(n³ + 5): conviene la radice?', 'No: dà 1. Serve un confronto.']]]
] },

'l43-1': { domanda: 'Posso guardare solo chi comanda e ignorare il resto?', pezzi: [
 ['p', 'Il confronto semplice obbliga a trovare disuguaglianze vere, e spesso è una fatica. Ma se per n grande a_n e b_n sono <b>quasi proporzionali</b>, le due serie devono fare la stessa cosa. È il criterio del confronto asintotico, CA.'],
 ['f', 'a_n/b_n → l, con 0 < l < +∞  ⟹  Σ a_n e Σ b_n hanno lo stesso comportamento', [['ipotesi', 'a_n ≥ 0 e b_n > 0, almeno da un certo n in poi'], ['l', 'finito e diverso da 0; non serve che sia 1'], ['si scrive', 'Σ a_n ~ Σ b_n']]],
 ['p', 'Lo stesso comportamento vuol dire: convergono tutte e due o divergono tutte e due. <b>Non</b> che le somme siano uguali.'],
 ['fig', figFascia(), 'I punti sono i quozienti. Da un certo n in poi restano fra l/2 e 3l/2.'],
 ['passi', 'Dimostrazione', [['l/2 ≤ a_n/b_n ≤ 3l/2 da un certo n in poi', 'definizione di limite con ε = l/2, possibile perché l > 0'], ['(l/2)·b_n ≤ a_n ≤ (3l/2)·b_n', 'moltiplico per b_n, che è positivo'], ['se Σ b_n converge, converge Σ (3l/2)b_n', 'quindi Σ a_n converge per confronto'], ['se Σ b_n diverge, diverge Σ (l/2)b_n', 'quindi Σ a_n diverge per confronto']]],
 ['p', 'Ogni ipotesi ha il suo posto. Il segno serve per moltiplicare e per usare il confronto. l > 0 serve per la fascia dal basso, l finito per quella dall’alto.'],
 ['es', 'una razionale (costruito)', 'Σ (2n + 1)/(n³ + 4).', ['Per n grande comandano 2n sopra e n³ sotto: confronto con b_n = 1/n².', 'a_n/b_n = (2n³ + n²)/(n³ + 4) → 2.', '2 è finito e diverso da 0: le due serie fanno la stessa cosa.', 'Σ 1/n² converge (pagina seguente).'], 'Converge. Il disegno qui sopra è proprio questo quoziente, con l = 2.'],
 ['h', 'Come si scrive in un compito'],
 ['ul', ['dici che i termini sono positivi, almeno da un certo n in poi;', 'nomini b_n;', 'calcoli il limite del quoziente;', 'dici che cosa fa Σ b_n e perché;', 'concludi «per il CA».']],
 ['int', 'Senza segno costante il criterio è <b>falso</b>. Prendi (−1)^n/√n + 1/n e (−1)^n/√n: il quoziente è 1 + (−1)^n/√n → 1, ma la prima serie diverge e la seconda converge (lo vedrai con Leibniz).'],
 ['err', 'Scrivere «a_n ~ 1/n², quindi la somma è la stessa». Il CA non dice niente sul valore. Dice solo se esiste.'],
 ['ricorda', ['L’enunciato con tutte le ipotesi.', 'Perché si prende ε = l/2.', 'Dove serve b_n > 0.', 'I cinque passaggi del compito.', 'Perché il segno non è un dettaglio.']],
 ['prova', [['a_n/b_n → 1/1000 e Σ b_n diverge?', 'Σ a_n diverge.'], ['a_n/b_n → 0: vale il caso standard?', 'No: l deve essere diverso da 0. Ci sono i casi limite.'], ['Σ a_n ~ Σ b_n e Σ b_n = 4: Σ a_n?', 'Converge; il valore non si sa.']]]
] },

'l43-2': { domanda: 'Quali sono le serie con cui confrontare tutto?', pezzi: [
 ['p', 'Serve un metro. Le potenze di 1/n sono il più usato: si chiamano <b>serie armoniche generalizzate</b>, e la loro soglia è 1.'],
 ['f', 'Σ_{n≥1} 1/n^a converge  ⟺  a > 1', [['a = 1', 'è già fuori: Σ 1/n diverge'], ['a = 1,01', 'è già dentro: converge']]],
 ['fig', figArm(), 'Tutte e due crescono sempre. Una ha un tetto, l’altra no.'],
 ['passi', 'Che cosa si dimostra a lezione', [['(1/n²)/(1/(n(n − 1))) = (n − 1)/n → 1', 'CA con la telescopica che converge: Σ 1/n² converge'], ['(1/n)/log(1 + 1/n) → 1', 'CA con la telescopica che diverge: Σ 1/n diverge'], ['a ≥ 2: 1/n^a ≤ 1/n²', 'converge per confronto'], ['a ≤ 1: 1/n^a ≥ 1/n', 'diverge per confronto']]],
 ['p', 'Restano i casi 1 < a < 2. La lezione li rimanda al criterio serie-integrale, che arriva con gli integrali.'],
 ['int', 'Se non vuoi aspettare, si può fare a mano, raggruppando i termini a <b>pacchetti</b> che raddoppiano: 1 termine, 2 termini, 4 termini, 8 termini… Nel pacchetto che parte da n = 2^k ci sono 2^k termini, ognuno al più 1/2^{ka}. Il pacchetto vale al più 2^k/2^{ka} = (2^{1−a})^k: una geometrica di ragione 2^{1−a}, che è minore di 1 proprio quando a > 1.'],
 ['p', 'Con lo stesso trucco vedi perché 1/n diverge: 1/3 + 1/4 > 1/2, poi 1/5 + … + 1/8 > 1/2, e così via. Ogni pacchetto aggiunge più di mezzo. È lentissima, però: per superare 10 servono 12367 termini.'],
 ['h', 'Con un logaritmo in più'],
 ['f', 'Σ_{n≥2} 1/(n·(log n)^a) converge  ⟺  a > 1', [['per ora', 'è un fatto da ricordare; si dimostra con gli integrali'], ['attenzione', 'vale solo se l’esponente di n è esattamente 1']]],
 ['tab', ['serie', 'esito'], [['Σ a^n', 'converge se e solo se |a| < 1'], ['Σ 1/n^a', 'converge se e solo se a > 1'], ['Σ 1/(n·(log n)^a)', 'converge se e solo se a > 1'], ['Σ log(1 + 1/n)', 'diverge']]],
 ['es', 'riconoscere l’esponente (costruito)', 'Σ 1/(n√n),   Σ √n/n,   Σ 1/n^{0,99}.', ['1/(n√n) = 1/n^{3/2}: 3/2 > 1, converge.', '√n/n = 1/n^{1/2}: 1/2 ≤ 1, diverge.', '0,99 ≤ 1: diverge.'], 'Prima riscrivi tutto come una sola potenza, poi guardi la soglia.'],
 ['err', 'Confondere Σ 1/n^a con Σ a^n. Nella prima n sta alla base, nella seconda all’esponente. 1/n² è una potenza, 1/2^n è una geometrica: la seconda va a 0 molto più in fretta.'],
 ['ricorda', ['La soglia delle armoniche.', 'Le due dimostrazioni con le telescopiche.', 'I due confronti per a ≥ 2 e a ≤ 1.', 'L’idea dei pacchetti.', 'La serie con il logaritmo.']],
 ['prova', [['Σ 1/∛(n²)?', 'Esponente 2/3: diverge.'], ['Σ 5/n⁴?', 'Converge: la costante non conta.'], ['Σ 1/(n·√(log n))?', 'a = 1/2 ≤ 1: diverge.']]]
] },

'l43-3': { domanda: 'Come trovo la serie giusta con cui confrontare?', pezzi: [
 ['p', 'Sopra e sotto cerca il termine <b>più veloce</b>, butta gli altri e semplifica. Quello che resta è b_n. Poi, e solo poi, fai il limite del quoziente per dimostrarlo.'],
 ['fig', figScala(), 'Se due termini stanno su gradini diversi, comanda il più alto.'],
 ['tab', ['che cosa c’è', 'come si trova b_n'], [['potenze di n', 'differenza dei gradi: (n⁴ + n³)/(n⁶ + 10) ~ 1/n²'], ['esponenziali', 'le basi più grandi: (2^n + n^10)/(3^n + cos n) ~ (2/3)^n'], ['fattoriali e n^n', '(n! + 10^n)/(n^n + 7^n) ~ n!/n^n'], ['funzioni di 1/n', 'Taylor con y = 1/n: 1 − cos(1/n) ~ 1/n²']]],
 ['passi', 'Il terzo, in due passaggi', [['(n! + 10^n)/n! = 1 + 10^n/n! → 1', 'raccolgo n! sopra'], ['(n^n + 7^n)/n^n = 1 + (7/n)^n → 1', 'raccolgo n^n sotto: il CA è dimostrato'], ['n!/n^n: rapporto (n/(n + 1))^n', 'secondo passaggio: criterio del rapporto'], ['= 1/(1 + 1/n)^n → 1/e < 1', 'converge, quindi converge anche la serie di partenza']]],
 ['p', 'I passaggi «spiegare perché» lasciati in sospeso a lezione sono i primi due: 10^n/n! → 0 perché il fattoriale sta più in alto, e (7/n)^n → 0 perché per n ≥ 14 la base è al più 1/2.'],
 ['h', 'Prima di tutto, la CN'],
 ['p', 'Σ (3^n + n)/(2^n + n^100): sopra comanda 3^n, sotto 2^n. Il quoziente è come (3/2)^n → +∞. Non serve nessun CA: la CN non è verificata e i termini sono positivi, quindi diverge.'],
 ['h', 'Funzioni di 1/n'],
 ['passi', '1 − cos(1/n)', [['cos y = 1 − y²/2 + o(y²)', 'y = 1/n → 0'], ['1 − cos(1/n) = 1/(2n²) + o(1/n²)', ''], ['diviso 1/n² tende a 1/2', 'CA: converge come Σ 1/n²']]],
 ['p', 'Un caso a parte è Σ 1/n^{log n}: l’esponente cresce con n. Per n ≥ 9 si ha log n ≥ 2, quindi 1/n^{log n} ≤ 1/n²: converge per confronto semplice.'],
 ['es', 'tre in fila (costruito)', '1) Σ (√n + log n)/(n² + 3).  2) Σ (5^n + n³)/(6^n − n).  3) Σ (tg(1/n) − 1/n).', ['1) √n/n² = 1/n^{3/2}: converge.', '2) (5/6)^n: geometrica, converge.', '3) tg y = y + y³/3 + o(y³): il termine è come 1/(3n³), converge.'], 'Convergono tutte. Nella terza le due parti separate divergono: spezzare era vietato.'],
 ['err', 'Sostituire dentro la serie: «1 − cos(1/n) = 1/(2n²)». Non è un’uguaglianza. Scrivi il quoziente, fai il limite e poi cita il CA.'],
 ['ricorda', ['La scala delle velocità.', 'Che cosa fare con i gradi.', 'I due passaggi con n! e n^n.', 'Taylor con 1/n.', 'Quando basta la CN.']],
 ['prova', [['Σ (n + 1)/(n² + n√n)?', '~ 1/n: diverge.'], ['Σ (e^{1/n²} − 1)?', '~ 1/n²: converge.'], ['Σ (4^n + 1)/(n! + 2)?', '~ 4^n/n!: converge per il rapporto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
