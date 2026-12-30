/* Teoria del Blocco 9 di Analisi, seconda parte · lezioni 61-62 della prof.ssa Ghisi (equazioni e disequazioni con lo studio di funzione).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b9_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function fig2sen() { function f(x) { return x - 2 * M.sin(x); } var a = M.PI / 3, z = 1.8955; return G({ h: 200, alt: 'Grafico di x meno 2 seno di x per x positivo: scende, risale, taglia l’asse una sola volta fra pi greco terzi e 2.', x: [-0.8, 7.4], y: [-1.7, 7], tx: [[5 * a, '5π/3']], seg: [[a, 0, a, f(a), C.mu, 1], [5 * a, 0, 5 * a, f(5 * a), C.mu, 1]], curve: [{ f: f, da: 0, a: 7, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5], [z, 0, C.s, 0, 5], [a, f(a), C.ok, 0, 5], [5 * a, f(5 * a), C.d, 0, 5]], testi: [[2.2, -0.75, 'α', { c: C.s, b: 1 }], [1.35, -1.55, 'minimo in π/3', { c: C.ok, b: 1 }]] }); }
function figLam() { return G({ h: 230, alt: 'Cubica con massimo locale 6 in meno 1 e minimo locale 2 in 1; le rette orizzontali la tagliano 1, 2 o 3 volte.', x: [-3.1, 3.4], y: [-0.9, 8.4], tx: [[-1, '−1'], [1, '1']], seg: [[-2.9, 6, 2.6, 6, C.s, 1], [-2.9, 2, 2.6, 2, C.s, 1], [-2.9, 4, 2.6, 4, C.ok, 1]], curve: [{ f: function (x) { return x * x * x - 3 * x + 4; }, da: -2.36, a: 2.26, c: C.p, w: 3 }], punti: [[-1, 6, C.d, 0, 5], [1, 2, C.d, 0, 5], [-M.sqrt(3), 4, C.ok, 0, 5], [0, 4, C.ok, 0, 5], [M.sqrt(3), 4, C.ok, 0, 5]], testi: [[2.7, 5.8, 'λ = 6', { c: C.s }], [2.7, 3.8, 'λ = 4', { c: C.ok }], [2.7, 1.8, 'λ = 2', { c: C.s }]] }); }
function figExx() { function f(x) { return M.exp(x) / x; } return G({ h: 235, alt: 'Grafico di e alla x fratto x: a sinistra tutto negativo, a destra una U con minimo e nel punto 1.', x: [-3.3, 4], y: [-5.4, 9], tx: [[1, '1']], seg: [[-3, M.E, 3.2, M.E, C.s, 1]], curve: [{ f: f, da: -3.1, a: -0.16, c: C.d, w: 3 }, { f: f, da: 0.127, a: 3.1, c: C.p, w: 3 }], punti: [[1, M.E, C.s, 0, 5]], testi: [[3.25, 2.5, 'y = e', { c: C.s, b: 1 }], [1.1, 8.1, 'due soluzioni', { c: C.p, b: 1 }], [1.1, 1, 'nessuna', { b: 1 }], [-3.1, -3.2, 'una sola', { c: C.d, b: 1 }]] }); }
function figAtg2() { function f(x) { return x - M.atan(x * x); } return G({ h: 205, alt: 'x meno arcotangente di x al quadrato per x positivo: sale fino a x segnato, scende fino a 1 restando positiva, poi risale.', x: [-0.35, 2.7], y: [-0.22, 1.2], tx: [[0.5437, 'x̄'], [1, '1']], seg: [[0.5437, 0, 0.5437, f(0.5437), C.mu, 1], [1, 0, 1, f(1), C.mu, 1]], curve: [{ f: f, da: 0, a: 2.4, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5], [0.5437, f(0.5437), C.d, 0, 5], [1, f(1), C.ok, 0, 5]], testi: [[1.15, 0.12, 'f(1) = 1 − π/4 > 0', { c: C.ok, b: 1 }], [0.25, 0.5, 'massimo locale', { c: C.d, b: 1 }]] }); }
function figLogl() { return G({ h: 205, alt: 'Logaritmo di 1 più x e tre rette per l’origine: solo quella con pendenza fra 0 e 1 lo incontra una seconda volta.', x: [-0.5, 5.2], y: [-0.8, 3], seg: [[0, 0, 2.2, 2.75, C.d], [0, 0, 2.7, 2.7, C.s, 1], [0, 0, 5, 2.5, C.ok]], curve: [{ f: function (x) { return M.log(1 + x); }, da: 0, a: 5, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5], [2.5129, 1.2565, C.ok, 0, 5]], testi: [[0.5, 2.3, 'λ > 1', { c: C.d, b: 1 }], [2.75, 2.65, 'λ = 1', { c: C.s, b: 1 }], [3.6, 2.35, 'λ = 1/2', { c: C.ok, b: 1 }], [3.5, 1.05, 'log(1 + x)', { c: C.p, b: 1 }]] }); }

SITO.teoria('analisi', 'b9', {
'l61': { filo: 'Un’equazione che non sai risolvere non è un vicolo cieco: puoi sapere <b>quante</b> soluzioni ha, e dove stanno, senza trovarle. Basta trasformarla in uno studio di funzione.' },
'l62': { filo: 'Due situazioni scomode: f′ ha un segno che non si legge a occhio, oppure isolare il parametro peggiora le cose. In tutti e due i casi la via d’uscita è un altro, piccolo studio di funzione.' },

'l61-1': { domanda: 'Come usi una funzione per risolvere una disequazione o contare gli zeri?', pezzi: [
 ['p', 'Hai x da una parte e arctg x dall’altra. Non c’è un’algebra che le mescoli. Il trucco: <b>porta tutto da una parte</b> e chiama f quello che ottieni. Adesso la domanda è solo «che segno ha f?».'],
 ['es', 'disequazione, da lezione', 'x ≥ arctg x', ['f(x) = x − arctg x, f(0) = 0.', 'f′ = 1 − 1/(1 + x²) = x²/(1 + x²) ≥ 0, nulla solo in 0.', 'Strettamente crescente: f ≥ 0 per x ≥ 0, f < 0 per x < 0.'], 'Vale se e solo se x ≥ 0.'],
 ['p', 'Non è servito altro: né limiti, né grafico. Una funzione strettamente crescente con uno zero noto ha il segno già deciso.'],
 ['h', 'Contare gli zeri: x = 2·sen x'],
 ['passi', 'Lo studio', [['g(x) = x − 2·sen x', 'dispari: guardo x ≥ 0 e poi raddoppio'], ['g(0) = 0', 'una soluzione c’è già'], ['g′ = 1 − 2·cos x ≥ 0 ⟺ cos x ≤ 1/2', 'cambio di segno in π/3, 5π/3, 7π/3, …'], ['x > 2 ⟹ g(x) ≥ x − 2 > 0', 'oltre 2 niente zeri: gli infiniti punti critici non interessano'], ['in ]0, π/3] g scende da 0', 'quindi g < 0: nessuno zero'], ['in [π/3, 2] g sale da un valore negativo a 2 − 2·sen 2 > 0', 'un solo zero α']]],
 ['fig', fig2sen(), 'Per x ≥ 0: zeri in 0 e in α, circa 1,896. Per simmetria c’è anche −α.'],
 ['p', 'In tutto <b>tre soluzioni</b>: −α, 0, α. La stima «x > 2» è la mossa che salva: rinchiude il problema in un intervallo piccolo.'],
 ['es', 'lo stesso schema (costruito)', 'Quante soluzioni ha 2x = sen x + 3?', ['g(x) = 2x − sen x − 3, g′ = 2 − cos x ≥ 1 > 0.', 'g → ±∞ a ±∞.'], 'Una sola. Sta fra 1 e 2, perché g(1) = −1 − sen 1 < 0 e g(2) = 1 − sen 2 > 0.'],
 ['idea', 'Prima di derivare, chiediti dove una soluzione <b>può</b> stare. Se c’è un seno o un coseno, |sen| ≤ 1 taglia via quasi tutto l’asse.'],
 ['err', 'Con una funzione dispari, contare le soluzioni per x ≥ 0 e raddoppiare tutto. Lo 0 va contato una volta sola: 1 + 2·1 = 3, non 4.'],
 ['ricorda', ['Porta tutto da una parte.', 'x ≥ arctg x con una riga di conti.', 'I punti critici di x − 2·sen x.', 'Perché oltre 2 non serve guardare.', 'Il conto finale con la simmetria.']],
 ['prova', [['Per quali x vale e^x ≥ 1 + x?', 'Tutti: e^x − 1 − x ha minimo 0 in 0.'], ['Soluzioni di x = sen x?', 'Solo 0.'], ['Soluzioni di x = 5 + cos x: dove?', 'In [4, 6], e ce n’è una sola.']]]
] },

'l61-2': { domanda: 'Come cambia il numero di soluzioni di f(x) = λ quando muovi λ?', pezzi: [
 ['p', 'Disegna f <b>una volta sola</b>. Poi λ è una riga orizzontale che fai scorrere dal basso verso l’alto, e conti quante volte tocca il grafico.'],
 ['passi', 'x³ − 3x + 4 = λ', [['f → −∞ a −∞,  f → +∞ a +∞', 'raccogliendo x³'], ['f′ = 3(x² − 1)', 'positiva fuori da [−1, 1], negativa dentro'], ['f(−1) = 6,  f(1) = 2', 'massimo locale e minimo locale']]],
 ['fig', figLam(), 'Il conto cambia solo alle altezze 2 e 6.'],
 ['tab', ['λ', 'quante', 'dove'], [['λ < 2', '1', 'in ]−∞, −1['], ['λ = 2', '2', 'una prima di −1, e x = 1'], ['2 < λ < 6', '3', 'una per pezzo'], ['λ = 6', '2', 'x = −1, e una dopo 1'], ['λ > 6', '1', 'in ]1, +∞[']]],
 ['p', 'La giustificazione è sempre la stessa: ogni pezzo è <b>strettamente monotono e continuo</b>, quindi prende ogni valore fra i suoi estremi una e una sola volta. Tre pezzi, tre immagini: ]−∞, 6], [2, 6], [2, +∞[. Per ogni λ guardi in quante di queste sta.'],
 ['h', 'La tabella si costruisce, non si indovina'],
 ['p', 'Le altezze da guardare sono: i valori di f nei massimi e minimi locali, e i limiti agli estremi. Ordinale; dividono ℝ in intervalli, e in ogni intervallo il conto è costante.'],
 ['es', 'con un limite finito (costruito)', 'x²·e^{−x} = λ.', ['f′ = x(2 − x)e^{−x}: minimo locale in 0, massimo locale in 2.', 'f(0) = 0, f(2) = 4/e² (circa 0,541).', 'Limiti: +∞ a −∞, 0 a +∞ (mai raggiunto).'], 'λ < 0: nessuna. λ = 0: una. 0 < λ < 4/e²: tre. λ = 4/e²: due. λ > 4/e²: una.'],
 ['p', 'Qui lo 0 pesa due volte: è il valore del minimo, preso in x = 0, ed è il limite a +∞, che <b>non</b> viene preso. Per λ = 0 la soluzione è una.'],
 ['err', 'Dimenticare i casi con l’uguale (λ = 2, λ = 6). Sono proprio quelli in cui il numero è diverso, e spesso valgono punti a sé.'],
 ['ricorda', ['Un solo grafico, tante rette.', 'Le altezze che contano.', 'La tabella dell’esempio.', 'Perché ogni pezzo dà al più una soluzione.', 'Limite raggiunto o no.']],
 ['prova', [['x³ − 3x + 4 = 0: quante?', 'Una, minore di −1.'], ['x⁴ − 2x² = λ con λ = 0?', 'Tre: 0 e ±√2.'], ['arctg x = 2?', 'Nessuna: 2 > π/2.']]]
] },

'l61-3': { domanda: 'Quando conviene isolare λ, e perché il disegno sovrapposto può ingannare?', pezzi: [
 ['p', 'e^x = λx. La tentazione è disegnare e^x e la retta λx e guardare. Per λ < 0 funziona: una sale, l’altra scende, si incontrano una volta. Per λ > 0 no: tutte e due salgono, e a occhio potresti dire zero, uno, due o più.'],
 ['p', 'La lezione 60 ti ha già avvertito: due curve crescenti possono incrociarsi quante volte vogliono. Serve un conto.'],
 ['h', 'Isolare λ'],
 ['p', 'x = 0 non è mai soluzione (verrebbe 1 = 0). Quindi divido: <b>e^x/x = λ</b>. Adesso λ è da solo e torni all’unità precedente.'],
 ['passi', 'f(x) = e^x/x', [['dominio x ≠ 0', 'due pezzi'], ['f → 0 a −∞,  f → −∞ per x → 0⁻', 'a sinistra è tutta negativa'], ['f → +∞ per x → 0⁺ e per x → +∞', 'a destra è tutta positiva'], ['f′ = e^x(x − 1)/x²', 'negativa per x < 1 (x ≠ 0), positiva dopo'], ['f(1) = e', 'minimo del pezzo destro']]],
 ['fig', figExx(), 'Due pezzi: quello rosa per λ negativo, quello azzurro per λ positivo.'],
 ['tab', ['λ', 'soluzioni'], [['λ < 0', '1, negativa'], ['0 ≤ λ < e', '0'], ['λ = e', '1, x = 1'], ['λ > e', '2, una in ]0, 1[ e una dopo 1']]],
 ['p', 'Leggilo anche geometricamente: y = ex è la retta per l’origine <b>tangente</b> a e^x, in x = 1. Più ripida taglia due volte, meno ripida non tocca.'],
 ['es', 'stessa mossa (costruito)', 'log x = λx, per x > 0.', ['Isolo: log x/x = λ.', 'f′ = (1 − log x)/x²: sale fino a e, poi scende. f(e) = 1/e.', 'Limiti: −∞ in 0⁺, 0 a +∞ (da sopra).'], 'λ ≤ 0: una. 0 < λ < 1/e: due. λ = 1/e: una. λ > 1/e: nessuna.'],
 ['idea', 'Isolare λ significa: <b>uno</b> studio per tutti i λ insieme. Se non isoli, devi studiare una funzione diversa per ogni λ.'],
 ['err', 'Dividere per x senza guardare x = 0 a parte. Qui 0 non era soluzione; in log(1 + x) = λx lo è <b>sempre</b>, e dividendo la perderesti.'],
 ['ricorda', ['Perché sovrapporre non basta per λ > 0.', 'x = 0 a parte.', 'Lo studio di e^x/x.', 'La tabella finale.', 'La retta tangente y = ex.']],
 ['prova', [['e^x = 2x?', 'Nessuna: 2 < e.'], ['e^x = 3x?', 'Due: 3 > e.'], ['e^x = −5x?', 'Una, negativa.']]]
] },

'l62-1': { domanda: 'Che fai se il segno di f′ non si legge a occhio?', pezzi: [
 ['p', 'Trovi f′, provi a studiarne il segno e ti blocchi: è un’altra espressione complicata. Niente panico: f′ è una funzione, e <b>le funzioni le sai studiare</b>. Fai uno studio dentro lo studio.'],
 ['p', 'Esempio della lezione: quante soluzioni ha <b>x − arctg(x²) = 0</b>? Per x < 0 nessuna: x è negativo e −arctg(x²) pure. Poi f(0) = 0. Resta x > 0.'],
 ['f', 'f′(x) = 1 − 2x/(1 + x⁴) = (x⁴ − 2x + 1)/(1 + x⁴)', [['denominatore', 'sempre positivo: non conta'], ['numeratore', 'un quarto grado. In x = 1 fa 0']]],
 ['h', 'Prima strada: scomporre'],
 ['p', 'Se 1 è uno zero, (x − 1) è un fattore: <b>x⁴ − 2x + 1 = (x − 1)(x³ + x² + x − 1)</b>. Il secondo fattore g ha g′ = 3x² + 2x + 1 > 0, g(0) = −1, g(1) = 2: si annulla una volta sola, in un punto x̄ fra 0 e 1.'],
 ['h', 'Seconda strada: studiare il numeratore'],
 ['p', 'h(x) = x⁴ − 2x + 1: h(0) = 1, h(1) = 0, h′ = 2(2x³ − 1). Scende fino a (1/2)^{1/3} (circa 0,794), poi sale. In quel punto vale meno di h(1) = 0. Quindi h si annulla una volta prima e una volta in 1.'],
 ['p', 'Le due strade dicono la stessa cosa: f sale in [0, x̄], scende in [x̄, 1], risale dopo 1.'],
 ['fig', figAtg2(), 'La valle in x = 1 decide tutto: se scendesse sotto zero, ci sarebbero altre soluzioni.'],
 ['p', 'f(1) = 1 − π/4 > 0. Quindi per x > 0 la funzione è sempre positiva e l’unica soluzione è <b>x = 0</b>.'],
 ['idea', 'Quanto vale x̄? Circa 0,544, ma <b>non serve</b>. Ti serviva solo sapere che sta fra 0 e 1. Chiedersi «mi serve davvero?» fa risparmiare metà dei conti.'],
 ['es', 'studio nello studio (costruito)', 'Segno di e^x − 1 − x − x²/2.', ['f′ = e^x − 1 − x: segno non ovvio.', 'f″ = e^x − 1: negativa prima di 0, positiva dopo. Quindi f′ ha minimo in 0, dove vale 0: f′ ≥ 0.', 'f strettamente crescente e f(0) = 0.'], 'Positiva per x > 0, negativa per x < 0.'],
 ['err', 'Fidarsi del disegno di x e arctg(x²) sovrapposti. Vicino a 1 le due curve passano a circa 0,21 di distanza: a mano libera le fai toccare senza accorgertene.'],
 ['ricorda', ['Perché x < 0 si esclude subito.', 'La scomposizione con (x − 1).', 'La seconda strada con h′.', 'Il valore che decide: f(1).', 'Che cosa non serviva calcolare.']],
 ['prova', [['x⁴ − 2x + 1: quanti zeri reali?', 'Due: x̄ e 1.'], ['Se fosse stato f(1) < 0?', 'Altre due soluzioni positive.'], ['Come verifichi la scomposizione?', 'Moltiplichi: x⁴ + x³ + x² − x − x³ − x² − x + 1.']]]
] },

'l62-2': { domanda: 'E quando isolare λ peggiora le cose?', pezzi: [
 ['p', '<b>log(1 + x) = λx</b>, con x ≥ 0. Se dividi per x ottieni log(1 + x)/x, che ha una derivata antipatica. Alternativa: <b>tieni λ fermo</b> e studia la differenza.'],
 ['f', 'g_λ(x) = log(1 + x) − λx', [['g_λ(0) = 0', 'x = 0 è soluzione per ogni λ'], ['la domanda diventa', 'ce ne sono altre?']]],
 ['tab', ['λ', 'che cosa succede per x > 0', 'soluzioni'], [['λ < 0', 'somma di due quantità positive', 'solo 0'], ['λ = 0', 'log(1 + x) > 0', 'solo 0'], ['λ ≥ 1', 'g_λ′ < 0: scende sempre', 'solo 0'], ['0 < λ < 1', 'sale fino a (1 − λ)/λ, poi va a −∞', '0 e un’altra']]],
 ['passi', 'Da dove viene', [['g_λ′ = 1/(1 + x) − λ = ((1 − λ) − λx)/(1 + x)', 'denominatore positivo'], ['g_λ′ ≥ 0 ⟺ x ≤ (1 − λ)/λ', 'per λ > 0'], ['se λ > 1 quel numero è negativo', 'quindi g_λ′ < 0 per ogni x ≥ 0'], ['se λ = 1: g_λ′ = −x/(1 + x), nulla solo in 0', 'monotonia II'], ['g_λ = x(log(1 + x)/x − λ) → −∞', 'log(1 + x)/x → 0']]],
 ['fig', figLogl(), 'La pendenza 1 è quella della tangente in 0: solo rette meno ripide tagliano di nuovo.'],
 ['es', 'un caso (costruito)', 'λ = 1/2: dove sta la seconda soluzione?', ['g sale fino a x = (1 − 1/2)/(1/2) = 1, poi scende.', 'g(2) = log 3 − 1 > 0 (circa 0,099).', 'g(3) = log 4 − 1,5 < 0 (circa −0,114).'], 'Fra 2 e 3.'],
 ['h', 'Come scegliere'],
 ['tab', ['situazione', 'mossa'], [['isolando λ la derivata resta semplice (e^x/x)', 'isola: un solo studio'], ['isolando esce una derivata brutta', 'tieni λ e dividi in casi'], ['non si riesce a isolare', 'tieni λ e dividi in casi']]],
 ['int', 'Isolare qui non è impossibile. Per x > 0 la derivata di log(1 + x)/x ha il segno di x/(1 + x) − log(1 + x), che vale 0 in 0 e ha derivata −x/(1 + x)² < 0: quindi è negativa. La funzione scende da 1 a 0, e ritrovi che per 0 < λ < 1 c’è una soluzione positiva. È di nuovo uno studio dentro lo studio.'],
 ['err', 'Moltiplicare o dividere per λ senza guardarne il segno: x ≤ (1 − λ)/λ vale <b>solo</b> per λ > 0. Per questo i casi λ < 0 e λ = 0 si trattano prima.'],
 ['ricorda', ['x = 0 c’è sempre.', 'I quattro casi.', 'Il punto (1 − λ)/λ.', 'Perché proprio la pendenza 1.', 'Quando isolare e quando no.']],
 ['prova', [['log(1 + x) = 0,9x: quante per x ≥ 0?', 'Due.'], ['Dove g_λ è massima con λ = 1/4?', 'In x = 3.'], ['log(1 + x) = 2x?', 'Solo x = 0.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
