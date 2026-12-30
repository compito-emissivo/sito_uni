/* Teoria del Blocco 8 di Analisi, prima parte · lezioni 50-52 della prof.ssa Ghisi (teorema degli zeri, monotonia, massimi e minimi locali).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b8_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function figZeri() { function f(x) { return 0.35 * (x - 1) * (x - 2.6) * (x - 4) + 0.02; } return G({ alt: 'Una funzione continua che parte sotto l’asse e finisce sopra: lo attraversa, qui tre volte.', x: [-0.5, 5.6], y: [-2.1, 2.7], curve: [{ f: f, da: 0.25, a: 4.9, c: C.p, w: 3 }], seg: [[0.25, 0, 0.25, f(0.25), C.mu, 1], [4.9, 0, 4.9, f(4.9), C.mu, 1]], punti: [[1, 0, C.ok, 0, 5], [2.6, 0, C.ok, 0, 5], [4, 0, C.ok, 0, 5], [0.25, f(0.25), C.d, 0, 5], [4.9, f(4.9), C.d, 0, 5]], testi: [[0.32, 0.25, 'a', { b: 1 }], [4.95, -0.45, 'b', { b: 1 }], [0.55, -1.75, 'f(a) < 0', { c: C.d, b: 1 }], [3.2, 2.2, 'f(b) > 0', { c: C.d, b: 1 }], [1.5, 1.1, 'tre zeri', { c: C.ok, b: 1 }]] }); }
function figImm() { function f(x) { return 1.2 + 0.9 * M.sin(1.5 * x - 1) + 0.25 * x; } var m = f(0.02), x, lo = 9, hi = -9; for (x = 0.3; x <= 4.2; x += 0.01) { lo = M.min(lo, f(x)); hi = M.max(hi, f(x)); } return G({ alt: 'Tutte le altezze fra il valore più basso e quello più alto vengono raggiunte dal grafico.', x: [-0.7, 5], y: [-0.4, 3.4], seg: [[0, 1.7, 4.6, 1.7, C.s, 1], [0, lo, 4.6, lo, C.mu, 1], [0, hi, 4.6, hi, C.mu, 1]], curve: [{ f: f, da: 0.3, a: 4.2, c: C.p, w: 3 }], testi: [[-0.45, 1.6, 'm', { c: C.s, b: 1 }], [2.7, hi + 0.14, 'il più alto', { g: 13 }], [2.7, lo - 0.34, 'il più basso', { g: 13 }]] }); }
function figMon1() { function f(x) { return 1.6 + 0.8 * (x - 2) + 0.55 * M.pow(x - 2, 2) * M.sin(5 * (x - 2)); } return G({ alt: 'Con derivata positiva in x₀ il grafico sta sotto a sinistra e sopra a destra, ma può ondeggiare.', x: [-0.4, 4], y: [-0.5, 3.4], seg: [[0.5, 1.6, 3.6, 1.6, C.mu, 1], [2, 0, 2, 1.6, C.mu, 1]], curve: [{ f: f, da: 0.75, a: 3.2, c: C.p, w: 3 }], punti: [[2, 1.6, C.s, 0, 5]], testi: [[1.92, -0.35, 'x₀', { b: 1 }], [2.6, 0.9, 'dopo: sopra', { c: C.ok, b: 1 }], [0.25, 2.6, 'prima: sotto', { c: C.d, b: 1 }]] }); }
function figLambda() { return G({ h: 210, alt: 'La curva di x più seno di x sale sempre: ogni retta orizzontale la incontra una volta sola.', x: [-4.4, 4.8], y: [-4.2, 4.6], ny: 'y', curve: [{ f: function (x) { return x + M.sin(x); }, da: -3.9, a: 4.1, c: C.p, w: 3 }], seg: [[-4, 2.4, 4.5, 2.4, C.s, 1], [-4, -2, 4.5, -2, C.s, 1]], punti: [[M.PI, M.PI, C.d, 0, 5], [-M.PI, -M.PI, C.d, 0, 5], [1.4, 2.386, C.ok, 0, 5], [-1.1, -1.99, C.ok, 0, 5]], testi: [[-3.6, 2.75, 'y = λ', { c: C.s, b: 1 }], [0.5, -3.4, 'f′ = 0 in −π e π', { c: C.d, b: 1 }], [1.7, 1.2, 'una soluzione', { c: C.ok, b: 1 }]] }); }
function figLoc() { function f(x) { return 1.5 + 1.1 * M.sin(1.7 * x) + 0.18 * x; } function z(k) { return M.acos(-0.18 / 1.87) * (k === 1 ? 1 : 0) / 1.7 + (k === 2 ? (2 * M.PI - M.acos(-0.18 / 1.87)) / 1.7 : 0); } var a = z(1), b = z(2); return G({ alt: 'Un massimo locale e un minimo locale: lì la tangente è orizzontale. Agli estremi no.', x: [-0.4, 5], y: [-0.6, 3.9], curve: [{ f: f, da: 0.1, a: 4.4, c: C.p, w: 3 }], seg: [[a - 0.5, f(a), a + 0.5, f(a), C.s], [b - 0.5, f(b), b + 0.5, f(b), C.s]], punti: [[a, f(a), C.ok, 0, 5], [b, f(b), C.d, 0, 5], [4.4, f(4.4), C.s, 0, 5]], testi: [[0.25, f(a) + 0.35, 'massimo locale', { c: C.ok, b: 1 }], [1.7, f(b) - 0.6, 'minimo locale', { c: C.d, b: 1 }], [3.45, 3.62, 'estremo', { c: C.s, b: 1 }]] }); }
function figTipi() { return G({ h: 210, nx: '', alt: 'Quattro funzioni con derivata nulla nel punto segnato: minimo, massimo, flesso ascendente, flesso discendente.', x: [-0.2, 12.2], y: [-1.9, 2.2], assi: false, curve: [{ f: function (x) { return (x - 1.5) * (x - 1.5) - 0.6; }, da: 0.2, a: 2.8, c: C.ok, w: 3 }, { f: function (x) { return 0.9 - (x - 4.5) * (x - 4.5); }, da: 3.2, a: 5.8, c: C.d, w: 3 }, { f: function (x) { return M.pow(x - 7.5, 3) * 0.6; }, da: 6.2, a: 8.8, c: C.p, w: 3 }, { f: function (x) { return -M.pow(x - 10.5, 3) * 0.6; }, da: 9.2, a: 11.8, c: C.s, w: 3 }], punti: [[1.5, -0.6, C.ok, 0, 5], [4.5, 0.9, C.d, 0, 5], [7.5, 0, C.p, 0, 5], [10.5, 0, C.s, 0, 5]], testi: [[0.75, 1.75, 'k = 2, +', { c: C.ok, b: 1 }], [3.75, 1.75, 'k = 2, −', { c: C.d, b: 1 }], [6.6, 1.75, 'k = 3, +', { c: C.p, b: 1 }], [9.7, 1.75, 'k = 3, −', { c: C.s, b: 1 }], [0.75, -1.7, 'minimo', { g: 13 }], [3.65, -1.7, 'massimo', { g: 13 }], [7.1, -1.7, 'sale', { g: 13 }], [9.85, -1.7, 'scende', { g: 13 }]] }); }

SITO.teoria('analisi', 'b8', {
'l50': { filo: 'Una funzione <b>continua</b> non può saltare: per passare da sotto a sopra deve attraversare lo zero. Da questa frase escono l’esistenza delle soluzioni, l’immagine di un intervallo e la surgettività.' },
'l51': { filo: 'La derivata in un punto dice poco; la derivata su <b>tutto un intervallo</b> dice se la funzione sale o scende. E se sale sempre, le equazioni f(x) = λ si contano senza risolverle.' },
'l52': { filo: 'Dove sono le cime e le valli di un grafico? Cerchi i punti con <b>derivata zero</b>, poi li classifichi: possono essere massimi, minimi, flessi oppure niente di tutto questo.' },

'l50-1': { domanda: 'Come fai a sapere che un’equazione ha una soluzione, senza trovarla?', pezzi: [
 ['p', 'Alle 6 fuori ci sono −3 gradi, a mezzogiorno +5. In qualche momento c’erano esattamente 0 gradi: la temperatura non salta. Il teorema degli zeri dice questo, e niente di più.'],
 ['fig', figZeri(), 'Da un segno all’altro devi passare per 0. Magari più di una volta.'],
 ['f', 'f: [a, b] → ℝ continua,  f(a)·f(b) < 0  ⟹  esiste c in ]a, b[ con f(c) = 0', [['f(a)·f(b) < 0', 'agli estremi i segni sono opposti'], ['esiste', 'almeno uno: non dice quanti e non dice dove']]],
 ['h', 'A che cosa serve ogni ipotesi'],
 ['tab', ['se togli', 'che cosa può succedere'], [['continua', 'la funzione salta da −1 a 1 senza passare per 0'], ['intervallo', '1/x: in −1 è negativa, in 1 è positiva, ma nel dominio manca lo 0'], ['segni opposti', 'x² + 1 è sempre positiva']]],
 ['p', 'Nota 1/x: è <b>continua</b> in ogni punto del suo dominio. Quello che manca è l’intervallo.'],
 ['passi', 'Dimostrazione, con f(a) < 0 < f(b)', [['A = {x ∈ [a, b] : f(x) > 0},  c = inf A', 'A non è vuoto perché contiene b. c è il punto dove i valori positivi cominciano a comparire'], ['c > a e c < b', 'permanenza del segno: vicino ad a la f è negativa, vicino a b è positiva'], ['se fosse f(c) > 0', 'sarebbe positiva anche un po’ prima di c: allora c non sarebbe l’inf. Assurdo'], ['se fosse f(c) < 0', 'sarebbe negativa in tutto [c − δ, c + δ]: allora A comincerebbe dopo c + δ. Assurdo'], ['f(c) = 0', 'è l’unica possibilità rimasta']]],
 ['p', 'Dove si usa l’assioma di continuità? Nell’inf: in ℝ esiste sempre. In ℚ il teorema è falso: x² − 2 cambia segno fra 0 e 10, ma √2 non è razionale.'],
 ['es', 'localizzare una soluzione (costruito)', 'x³ + 2x − 7 = 0 ha una soluzione? Dove?', ['f è un polinomio, quindi è continua. f(1) = −4 e f(2) = 5: c’è uno zero in ]1, 2[.', 'Provo a metà: f(1,5) = −0,625, negativa. Lo zero è in ]1,5, 2[.', 'Ancora a metà: f(1,75) = 1,859, positiva. Lo zero è in ]1,5, 1,75[.'], 'Esiste, e a ogni dimezzamento sai dove sta con il doppio della precisione.'],
 ['slide', 'A p. 2 della lezione, nel caso f(c) < 0, l’intervallo è scritto [c − δ₃, 2 + δ₃]: quel 2 è una c scritta male, è [c − δ₃, c + δ₃]. Due righe sotto è giusto.'],
 ['err', 'Leggere il teorema al contrario. Se f(a) e f(b) hanno lo <b>stesso</b> segno non puoi dire «non ci sono zeri»: x² in [−1, 1] vale 1 agli estremi e si annulla in 0. Il teorema semplicemente tace.'],
 ['ricorda', ['L’enunciato con le tre ipotesi.', 'Un controesempio per ciascuna.', 'Chi sono A e c nella dimostrazione.', 'I due assurdi.', 'Perché in ℚ non vale.']],
 ['prova', [['f(0) = 3, f(1) = −1, f(2) = 4, f continua: quanti zeri garantiti?', 'Due: uno in ]0, 1[ e uno in ]1, 2[.'], ['cos x = x ha soluzioni?', 'Sì: cos x − x vale 1 in 0 ed è negativa in 1.'], ['tg x cambia segno fra π/4 e 3π/4: si annulla?', 'No: in π/2 non è definita, non è un intervallo del dominio.']]]
] },

'l50-2': { domanda: 'Quali valori prende una funzione continua?', pezzi: [
 ['p', 'Lo 0 non ha niente di speciale. Se una funzione continua passa da 2 a 7, passa anche per 5. E per 3,14. E per tutti gli altri valori in mezzo.'],
 ['fig', figImm(), 'Qualunque altezza m scegli fra la più bassa e la più alta, il grafico la tocca.'],
 ['f', 'f continua in [a, b],  f(a) < m < f(b)  ⟹  esiste c in ]a, b[ con f(c) = m', [['nome', 'teorema dei valori intermedi'], ['come si dimostra', 'teorema degli zeri applicato a g(x) = f(x) − m'], ['vale anche', 'con f(a) > m > f(b)']]],
 ['p', 'Adesso guarda tutti i valori insieme. Se I è un intervallo, una semiretta o tutto ℝ, e f è continua, allora f prende <b>tutti</b> i valori compresi fra inf e sup. In parole: <b>l’immagine di un intervallo è un intervallo</b>.'],
 ['passi', 'Perché', [['inf f < m < sup f', 'prendo un valore m in mezzo'], ['esistono x₀, x₁ con f(x₀) < m < f(x₁)', 'è quello che dicono le parole inf e sup'], ['valori intermedi fra x₀ e x₁', 'm viene raggiunto']]],
 ['p', 'Gli estremi inf e sup possono essere raggiunti oppure no: vanno guardati a parte.'],
 ['h', 'Surgettiva senza risolvere niente'],
 ['p', 'f: ℝ → ℝ è surgettiva se prende ogni valore reale. Se è continua e i due limiti agli estremi sono −∞ e +∞ (con segni diversi), sup = +∞ e inf = −∞: è surgettiva. Vale su ogni intervallo.'],
 ['tab', ['funzione', 'limiti agli estremi', 'conclusione'], [['x⁵ − x³ + sen x su ℝ', '−∞ e +∞', 'surgettiva su ℝ: f(x) = λ ha sempre almeno una soluzione'], ['log x + tg x su ]0, π/2[', '−∞ e +∞', 'surgettiva su ℝ'], ['e^x + sen⁸x + x^10 su [0, +∞[', 'f(0) = 1 e +∞', 'immagine [1, +∞[']]],
 ['p', 'Nel terzo caso serve un passaggio in più: f(x) ≥ 1 perché e^x ≥ 1 e il resto è ≥ 0. E 1 viene raggiunto in 0. Per questo la parentesi è chiusa.'],
 ['es', 'immagine di un intervallo (costruito)', 'Qual è l’immagine di f(x) = 1/x + 2 su ]0, 1]?', ['È continua su un intervallo: l’immagine è un intervallo.', 'Per x → 0⁺ va a +∞, quindi il sup è +∞.', 'Su ]0, 1] si ha 1/x ≥ 1, quindi f ≥ 3, e f(1) = 3.'], '[3, +∞[, con il 3 compreso.'],
 ['err', 'Prendere solo i valori agli estremi. x² su [−1, 2] ha f(−1) = 1 e f(2) = 4, ma l’immagine è [0, 4]: il valore più basso è <b>dentro</b>.'],
 ['err', 'Dire che l’immagine di un intervallo aperto è aperta. x² su ]−1, 1[ ha immagine [0, 1[.'],
 ['ricorda', ['Valori intermedi: enunciato e la g da usare.', 'L’immagine di un intervallo è un intervallo.', 'Il criterio per la surgettività.', 'Come tratti inf e sup.', 'L’esempio con [1, +∞[.']],
 ['prova', [['x³ + cos x è surgettiva su ℝ?', 'Sì: continua, limiti −∞ e +∞.'], ['e^x è surgettiva su ℝ?', 'No: l’immagine è ]0, +∞[.'], ['f continua su ℝ prende solo valori interi: com’è fatta?', 'È costante: altrimenti prenderebbe anche i valori fra due interi.']]]
] },

'l51-1': { domanda: 'Che cosa dice la derivata su come si muove la funzione?', pezzi: [
 ['p', 'Ci sono due informazioni diverse, e confonderle è l’errore più comune di tutto il capitolo. Una riguarda <b>un punto</b>, l’altra <b>un intervallo</b>.'],
 ['h', 'Monotonia I: un punto solo'],
 ['f', 'f′(x₀) > 0  ⟹  per δ piccolo: f(x) < f(x₀) in [x₀ − δ, x₀[ e f(x) > f(x₀) in ]x₀, x₀ + δ]', [['x₀', 'punto interno'], ['perché', 'il rapporto incrementale tende a un numero positivo, quindi vicino a x₀ è positivo: numeratore e denominatore hanno lo stesso segno']]],
 ['fig', figMon1(), 'Prima sta sotto, dopo sta sopra. Ma non è detto che salga sempre.'],
 ['p', 'Il confronto è sempre con f(x₀). Se prendi due punti qualunque vicino a x₀, non sai chi è più alto. Quindi <b>non</b> puoi dire «f è crescente vicino a x₀».'],
 ['h', 'Monotonia II: tutto un intervallo'],
 ['f', 'I intervallo, f derivabile:  f debolmente crescente ⟺ f′ ≥ 0 in I;   f′ > 0 in I ⟹ f strettamente crescente', [['⟺', 'vale nei due sensi'], ['⟹', 'il secondo vale solo in avanti: x³ è strettamente crescente ma f′(0) = 0'], ['con ≤ e <', 'stessa cosa con decrescente']]],
 ['passi', 'Dimostrazione', [['crescente ⟹ (f(x) − f(x₀))/(x − x₀) ≥ 0', 'sopra e sotto hanno lo stesso segno'], ['al limite f′(x₀) ≥ 0', 'il ≥ passa al limite; il > diventerebbe comunque ≥'], ['viceversa, prendo x < y in I', 'voglio f(x) ≤ f(y)'], ['f(y) − f(x) = f′(c)·(y − x), con c fra x e y', 'è il teorema di Lagrange, lezione 56'], ['f′(c) ≥ 0 e y − x > 0', 'quindi f(y) ≥ f(x). Con f′ > 0 viene f(y) > f(x)']]],
 ['p', 'Dove si usa «intervallo»? In Lagrange: tutto il pezzo fra x e y deve stare nel dominio.'],
 ['es', 'trovare gli intervalli (costruito)', 'f(x) = x³ − 6x² + 9x + 1: dove cresce?', ['f′(x) = 3x² − 12x + 9 = 3(x − 1)(x − 3).', 'È positiva per x < 1 e per x > 3, negativa in mezzo.', 'f(1) = 5 e f(3) = 1: sale fino a 5, scende fino a 1, risale.'], 'Strettamente crescente in ]−∞, 1] e in [3, +∞[, strettamente decrescente in [1, 3].'],
 ['slide', 'A p. 1 della lezione, nella prima riga della tesi di monotonia I, c’è f(x) < f(x₀) per x ∈ ]x₀, x₀ + δ]. Il verso giusto è f(x) <b>></b> f(x₀), come esce dalla dimostrazione subito sotto.'],
 ['err', 'Unire due intervalli con ∪. L’esempio sopra <b>non</b> è crescente su ]−∞, 1] ∪ [3, +∞[: f(1) = 5 e f(3) = 1. Scrivi «in … e in …». Stesso problema per 1/x: derivata sempre negativa, ma f(−1) < f(1).'],
 ['ricorda', ['Monotonia I e che cosa non dice.', 'Monotonia II: quale parte è ⟺.', 'Il controesempio x³.', 'Dove entra Lagrange.', 'Perché serve un intervallo.']],
 ['prova', [['f′ < 0 su ]2, 5[: che cosa dici?', 'Strettamente decrescente in ]2, 5[.'], ['f strettamente crescente e derivabile: f′ > 0?', 'Non per forza: solo f′ ≥ 0.'], ['x⁵ + x è crescente?', 'Sì, strettamente su ℝ: f′ = 5x⁴ + 1 > 0.']]]
] },

'l51-2': { domanda: 'Quante soluzioni ha f(x) = λ?', pezzi: [
 ['p', 'Fissa un’altezza λ e tira una retta orizzontale. Quante volte incontra il grafico? Se il grafico sale sempre, al massimo una. Se prende anche tutti i valori, esattamente una.'],
 ['fig', figLambda(), 'x + sen x: in −π e π si ferma un attimo, ma sale sempre.'],
 ['tab', ['che cosa sai', 'che cosa concludi su f(x) = λ'], [['strettamente monotona (iniettiva)', '<b>al più</b> una soluzione'], ['surgettiva su ℝ', '<b>almeno</b> una soluzione'], ['tutte e due', '<b>esattamente</b> una, per ogni λ']]],
 ['es', 'il metodo completo, da lezione', 'Quante soluzioni ha 2x + sen x = λ, al variare di λ?', ['f′(x) = 2 + cos x ≥ 1 > 0: strettamente crescente, quindi al più una.', 'f è continua, per x → ±∞ tende a ±∞ (2x comanda, sen x è limitato): surgettiva, almeno una.'], 'Una e una sola, per ogni λ reale.'],
 ['p', 'Ora il caso scomodo: f′ non è sempre positiva, ogni tanto si annulla.'],
 ['f', 'Monotonia III:  f′ ≥ 0 in un intervallo I, nulla solo in punti isolati  ⟹  f strettamente crescente', [['isolati', 'attorno a ciascuno c’è un intervallino in cui f′ non si annulla più'], ['quanti', 'un numero finito, oppure infiniti ma staccati fra loro']]],
 ['passi', 'Perché', [['f è debolmente crescente', 'monotonia II'], ['se non lo fosse strettamente: f(x₁) = f(x₂) con x₁ < x₂', 'suppongo il contrario'], ['f costante in tutto [x₁, x₂]', 'in mezzo non può né scendere né salire e tornare'], ['f′ = 0 su un intervallo intero', 'ma gli zeri di f′ erano isolati. Assurdo']]],
 ['p', 'Due esempi di lezione. <b>arctg x − x</b>: f′ = 1/(1 + x²) − 1 ≤ 0, nulla solo in 0, quindi strettamente decrescente. <b>x + sen x</b>: f′ = 1 + cos x ≥ 0, nulla in π + 2kπ: infiniti punti, ma isolati, quindi strettamente crescente.'],
 ['es', 'con un parametro (costruito)', 'Quante soluzioni ha e^x + 3x = λ? E arctg x + x³ = λ?', ['Prima: f′ = e^x + 3 > 0, limiti −∞ e +∞. Una sola per ogni λ.', 'Seconda: f′ = 1/(1 + x²) + 3x² > 0, limiti −∞ e +∞. Una sola per ogni λ.'], 'Una e una sola in entrambi i casi. Non ne hai risolta nessuna.'],
 ['err', 'Fermarsi all’iniettività. arctg x è strettamente crescente, ma arctg x = 5 non ha soluzioni: i valori stanno fra −π/2 e π/2. «Al più una» comprende anche zero.'],
 ['idea', 'Se f è strettamente monotona ma non surgettiva, trova l’immagine (con i limiti) e rispondi per casi: una soluzione se λ è nell’immagine, nessuna se è fuori.'],
 ['ricorda', ['La tabella al più / almeno / esattamente.', 'Monotonia III e la parola «isolati».', 'La dimostrazione per assurdo.', 'x + sen x e arctg x − x.', 'Che cosa fai se non è surgettiva.']],
 ['prova', [['Soluzioni di x³ + x = λ?', 'Una sola per ogni λ.'], ['Soluzioni di arctg x = λ?', 'Una se |λ| < π/2, altrimenti nessuna.'], ['f′ ≥ 0 e nulla in tutto [0, 1]: strettamente crescente?', 'No: lì è costante. Gli zeri non sono isolati.']]]
] },

'l52-1': { domanda: 'Dove cerchi le cime e le valli di un grafico?', pezzi: [
 ['p', 'Sulla cima di una collina il terreno, per un attimo, è piatto. Se fosse in salita, facendo un passo saliresti ancora. Quindi le cime si cercano dove la pendenza è 0.'],
 ['f', 'x₀ è punto di massimo locale se esiste δ > 0 con f(x) ≤ f(x₀) per x ∈ [x₀ − δ, x₀ + δ]', [['x₀', 'è il <b>punto</b> di massimo, sull’asse x'], ['f(x₀)', 'è il <b>massimo</b> locale, il valore'], ['minimo locale', 'con ≥ al posto di ≤']]],
 ['fig', figLoc(), 'Tangente orizzontale nelle cime e nelle valli. All’estremo destro no.'],
 ['f', 'x₀ interno, di massimo o minimo locale, f derivabile in x₀  ⟹  f′(x₀) = 0', [['punto stazionario', 'un punto in cui f′ = 0']]],
 ['passi', 'Dimostrazione, x₀ di massimo locale', [['se f′(x₀) > 0', 'monotonia I: subito dopo x₀ la f è più grande di f(x₀). Assurdo'], ['se f′(x₀) < 0', 'subito prima di x₀ la f è più grande. Assurdo'], ['f′(x₀) = 0', 'resta solo questo']]],
 ['h', 'Le due ipotesi servono davvero'],
 ['tab', ['esempio', 'che cosa succede', 'ipotesi che manca'], [['x² su [0, 1], in x = 1', 'è il massimo, ma f′(1) = 2', 'interno'], ['|x| in x = 0', 'è il minimo, ma la derivata non esiste', 'derivabile']]],
 ['p', 'Quindi, per una f qualunque, i massimi e minimi locali vanno cercati in <b>tre</b> posti: punti stazionari interni, punti in cui f non è derivabile, estremi dell’insieme.'],
 ['p', 'E attenzione al verso: una cima interna, se f è derivabile, è stazionaria; ma <b>non</b> ogni punto stazionario è una cima o una valle. x³ in 0 ha derivata 0 e continua a salire.'],
 ['es', 'tutti i candidati (costruito)', 'f(x) = |x − 2| + x²/8 su ℝ: dove possono stare massimi e minimi locali?', ['Per x > 2: f′ = 1 + x/4, che si annulla in −4: fuori zona.', 'Per x < 2: f′ = −1 + x/4, che si annulla in 4: fuori zona.', 'In 2 non è derivabile: pendenza −1/2 a sinistra e 3/2 a destra. Prima scende, poi sale.'], 'Un solo punto di minimo, x = 2, con f(2) = 1/2. Chi guarda solo f′ = 0 non lo trova.'],
 ['err', 'Scrivere «il massimo è x = 2». Il massimo è un <b>valore</b> (una y), il punto di massimo è una x. In un esercizio che chiede il massimo, devi calcolare f(x₀).'],
 ['ricorda', ['La definizione con δ.', 'Il teorema, con le due ipotesi.', 'La dimostrazione con monotonia I.', 'I due controesempi.', 'I tre posti dove cercare.']],
 ['prova', [['f′(3) = 5, 3 interno: può essere un massimo locale?', 'No.'], ['f′(3) = 0: è per forza un massimo o un minimo?', 'No: può essere un flesso o altro.'], ['Un massimo assoluto interno è anche locale?', 'Sì: se vince su tutti, vince anche sui vicini.']]]
] },

'l52-2': { domanda: 'Ho un punto stazionario: di che tipo è?', pezzi: [
 ['p', 'La derivata prima è 0, quindi non aiuta più. Guardi la successiva. Se è 0 anche quella, ancora la successiva. La <b>prima che non si annulla</b> decide.'],
 ['fig', figTipi(), 'k è l’ordine della prima derivata diversa da 0; accanto c’è il suo segno.'],
 ['tab', ['k', 'f^{(k)}(x₀) > 0', 'f^{(k)}(x₀) < 0'], [['pari', 'minimo locale', 'massimo locale'], ['dispari', 'flesso ascendente', 'flesso discendente']]],
 ['p', 'Per ricordarla: vicino a x₀ la funzione si comporta come f(x₀) + a·(x − x₀)^k. Pari come x², che è una tazza; dispari come x³, che attraversa. Se a è negativo, si capovolge.'],
 ['passi', 'Dimostrazione con k = 2 e f″(x₀) > 0', [['f(x) = f(x₀) + f′(x₀)(x − x₀) + f″(x₀)(x − x₀)²/2 + o((x − x₀)²)', 'Taylor con Peano'], ['f(x) − f(x₀) = (x − x₀)²·[f″(x₀)/2 + o((x − x₀)²)/(x − x₀)²]', 'f′(x₀) = 0, raccolgo il quadrato'], ['la parentesi tende a f″(x₀)/2 > 0', 'quindi vicino a x₀ è positiva'], ['f(x) − f(x₀) > 0 per x ≠ x₀ vicino', 'x₀ è di minimo locale']]],
 ['es', 'i due esempi di lezione', '1) x² − x⁴.   2) x³ − x⁴.', ['1) f′ = 2x(1 − 2x²): stazionari 0 e ±1/√2. f″ = 2 − 12x²: f″(0) = 2, minimo locale; f″(±1/√2) = −4, massimi locali.', '2) f′ = x²(3 − 4x): stazionari 0 e 3/4. f″ = 6x − 12x²: f″(3/4) = −9/4, massimo locale.', 'In 0 f″ = 0: vado avanti. f‴ = 6 − 24x, f‴(0) = 6 > 0, ordine 3: flesso ascendente.'], 'Nel secondo caso serve la terza derivata.'],
 ['h', 'Quando il criterio non si può usare'],
 ['p', 'Se le derivate finiscono prima di trovarne una diversa da 0, o se sono <b>tutte</b> 0. Succede davvero, con funzioni che partono piattissime:'],
 ['tab', ['funzione (0 in x = 0)', 'segno', 'x = 0 è'], [['e^{−1/x²}', 'positiva dai due lati', 'minimo'], ['−e^{−1/x²}', 'negativa dai due lati', 'massimo'], ['x·e^{−1/x²}', 'negativa prima, positiva dopo', 'né massimo né minimo']]],
 ['p', 'Hanno tutte le derivate nulle in 0, eppure sono tre casi diversi. Allora si torna alla definizione: <b>studia il segno di f(x) − f(x₀)</b>.'],
 ['int', 'Esiste anche un tipo che non entra nei disegni: x²·sen(1/x^10), con valore 0 in 0. Ha derivata 0 in 0, ma vicino a 0 continua a cambiare segno. Non è massimo, non è minimo e non è un flesso.'],
 ['es', 'ordine 4 (costruito)', 'Classifica 0 per f(x) = 2x⁴ − x⁵.', ['f′ = 8x³ − 5x⁴, f″ = 24x² − 20x³, f‴ = 48x − 60x²: tutte 0 in 0.', 'Quarta derivata: 48 − 120x, in 0 vale 48 > 0.'], 'Ordine 4, pari, segno più: minimo locale. Lo vedi anche da f(x) = x⁴(2 − x), positiva vicino a 0.'],
 ['err', 'Dire «f″ = 0, quindi è un flesso». In x⁴ la derivata seconda in 0 è 0, ma c’è un minimo. Con f″ = 0 non hai finito: devi andare avanti.'],
 ['ricorda', ['La tabella pari/dispari.', 'La dimostrazione per k = 2.', 'x³ − x⁴ e perché serve f‴.', 'I tre esempi con e^{−1/x²}.', 'Che cosa fai se il criterio non funziona.']],
 ['prova', [['f′ = f″ = 0, f‴ = −2 in x₀?', 'Flesso discendente.'], ['−x⁶ in 0?', 'Massimo: ordine 6, negativo.'], ['f′(1) = 0, f″(1) = 3?', 'Minimo locale in 1.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
