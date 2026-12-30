/* Teoria del Blocco 12 (Analisi 1, 2° semestre) · lezioni 67-70 della prof.ssa Ghisi, anno 2025/26: che cos'è un integrale, primitive, primi calcoli.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi2_b12_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function rett(f, a, b, n, alto, c) { var o = [], i, h = (b - a) / n, x; for (i = 0; i < n; i++) { x = a + i * h; (function (y, x) { o.push({ f: function () { return y; }, da: x, a: x + h, c: c }); })(alto(f(x), f(x + h)), x); } return o; }
function scala(A) { return A.map(function (r) { return [r.da, r.f(), r.a, r.f(), r.c, 0]; }); }
function figSegno() { return G({ alt: 'Funzione a scalino: vale 2, poi meno 1, poi 1. Le parti sopra l’asse contano più, quella sotto meno.', x: [-0.6, 6.7], y: [-1.9, 2.9], tx: [[2, '2', 1], [4, '4', 1], [6, '6']], ty: [[2, '2'], [-1, '−1']], aree: [{ f: function () { return 2; }, da: 0, a: 2, c: C.ok }, { f: function () { return -1; }, da: 2, a: 4, c: C.d }, { f: function () { return 1; }, da: 4, a: 6, c: C.ok }], seg: [[0, 2, 2, 2, C.p], [2, -1, 4, -1, C.p], [4, 1, 6, 1, C.p]], testi: [[0.75, 0.8, '+4', { b: 1, c: C.ok }], [2.75, -0.65, '−2', { b: 1, c: C.d }], [4.75, 0.35, '+2', { b: 1, c: C.ok }]] }); }
function figSotto() { var f = function (x) { return 0.35 * x * x + 0.4; }, A = rett(f, 0, 4, 4, M.min, C.ok), B = rett(f, 0, 4, 4, M.max, C.s); return G({ h: 230, alt: 'Una curva crescente fra due scale: quella verde sta sotto, quella gialla sta sopra.', x: [-0.5, 4.7], y: [-0.9, 6.7], tx: [[4, 'b']], aree: A, seg: scala(A).concat(scala(B)), curve: [{ f: f, da: 0, a: 4, c: C.p }], testi: [[0.5, 5.2, 'ψ sta sopra f', { b: 1, c: C.s }], [2.35, 0.7, 'φ sta sotto', { b: 1, c: C.ok }]] }); }
function figMono() { var f = function (x) { return 0.35 * x * x + 0.4; }, i, a = [], sg = []; for (i = 0; i < 4; i++) (function (i) { a.push({ f: function () { return f(i + 1); }, g: function () { return f(i); }, da: i, a: i + 1, c: C.s }); a.push({ f: function () { return f(i + 1); }, g: function () { return f(i); }, da: 5, a: 6, c: C.s }); sg.push([i + 1, f(i + 1), 6, f(i + 1), C.mu, 1]); })(i); return G({ h: 225, alt: 'I rettangolini fra le due scale, spostati di lato, si impilano in una sola colonna alta f(b) meno f(a).', x: [-0.5, 7], y: [-0.9, 7.2], tx: [[4, 'b']], aree: a, seg: sg, curve: [{ f: f, da: 0, a: 4, c: C.p }], testi: [[0.4, 6.4, 'impilati: una colonna sola', { b: 1, c: C.s }]] }); }
function figSpezza() { var f = function (x) { return 1.4 + M.sin(x) * 0.7; }; return G({ h: 190, alt: 'L’area da a a b è l’area da a a c più quella da c a b.', x: [-0.5, 6.6], y: [-0.7, 2.8], tx: [[0.7, 'a'], [3, 'c'], [6, 'b']], aree: [{ f: f, da: 0.7, a: 3, c: C.ok }, { f: f, da: 3, a: 6, c: C.s }], seg: [[3, 0, 3, f(3), C.mu, 1]], curve: [{ f: f, da: 0.7, a: 6, c: C.p }], testi: [[1.35, 0.75, 'da a a c', { c: C.ok, b: 1 }], [3.6, 0.35, 'da c a b', { c: C.s, b: 1 }]] }); }
function figPrim() { function p(k) { return { f: function (x) { return x * x / 2 - 1 + k; }, da: -2.2, a: 2.2, c: k ? (k > 1 ? C.s : C.ok) : C.p, w: 2.5 }; } return G({ h: 230, alt: 'Tre parabole uguali spostate in verticale: nello stesso x hanno la stessa pendenza.', x: [-2.7, 3.6], y: [-1.6, 4], curve: [p(0), p(1), p(2)], seg: [0, 1, 2].map(function (k) { return [0.75, k - 0.84375, 1.75, k + 0.40625, C.d, 0, 3]; }), testi: [[1.9, 0.35, 'stessa', { c: C.d, b: 1 }], [1.9, -0.25 - 0.1, 'pendenza', { c: C.d, b: 1 }]] }); }
function figMedia() { var f = function (x) { return x * x / 3; }, m = 1, c = M.sqrt(3); return G({ h: 215, alt: 'Il rettangolo alto quanto il valor medio ha la stessa area della parte sotto la parabola.', x: [-0.7, 3.8], y: [-0.6, 3.4], tx: [[c, 'c'], [3, 'b']], ty: [[1, 'μ']], aree: [{ f: f, da: 0, a: 3, c: C.p }, { f: function () { return m; }, da: 0, a: 3, c: C.s }], seg: [[0, 1, 3, 1, C.s], [3, 0, 3, 3, C.mu, 1], [c, 0, c, 1, C.mu, 1]], curve: [{ f: f, da: 0, a: 3, c: C.p }], punti: [[c, 1, C.d]], testi: [[0.35, 2.3, 'f(c) = μ, la media', { b: 1, c: C.d }]] }); }
function figTFC() { var f = function (x) { return 1.2 + 0.5 * x - 0.05 * x * x; }; return G({ h: 205, alt: 'Spostando x di h l’area cresce di una striscia larga h e alta circa f(x).', x: [-0.6, 5.8], y: [-0.7, 3.4], tx: [[0.5, 'a'], [2.8, 'x'], [3.8, 'x + h']], aree: [{ f: f, da: 0.5, a: 2.8, c: C.p }, { f: f, da: 2.8, a: 3.8, c: C.s }], seg: [[2.8, 0, 2.8, f(2.8), C.s], [3.8, 0, 3.8, f(3.8), C.s]], curve: [{ f: f, da: 0.5, a: 5, c: C.p }], testi: [[1.3, 0.8, 'F(x)', { b: 1, c: C.p }], [2.2, 2.95, 'striscia ≈ f(x)·h', { b: 1, c: C.s }]] }); }
function figGeo() { return G({ w: 300, h: 215, alt: 'Quarto di cerchio di raggio 2.', x: [-0.5, 2.8], y: [-0.45, 2.5], tx: [[2, '2']], ty: [[2, '2']], aree: [{ f: function (x) { return M.sqrt(M.max(0, 4 - x * x)); }, da: 0, a: 2, c: C.ok }], curve: [{ f: function (x) { return M.sqrt(M.max(0, 4 - x * x)); }, da: 0, a: 2, c: C.p }], testi: [[0.45, 0.8, 'area π', { b: 1, c: C.ok }]] }); }
function figMod() { return G({ h: 215, alt: 'Il modulo di x² meno 1: fra 0 e 1 la parte negativa è ribaltata sopra l’asse.', x: [-0.35, 2.6], y: [-1.5, 3.6], tx: [[1, '1'], [2, '2']], aree: [{ f: function (x) { return 1 - x * x; }, da: 0, a: 1, c: C.s }, { f: function (x) { return x * x - 1; }, da: 1, a: 2, c: C.ok }], curve: [{ f: function (x) { return x * x - 1; }, da: 0, a: 1, c: C.d, tr: 1 }, { f: function (x) { return M.abs(x * x - 1); }, da: 0, a: 2, c: C.p }], testi: [[0.3, 1.3, 'ribaltata', { b: 1, c: C.s }], [0.62, -1.1, 'senza modulo', { b: 1, c: C.d }]] }); }

SITO.teoria('analisi2', 'b12', {
'l12a': { filo: 'Prima di calcolare: che cos’è un integrale? È un’<b>area con segno</b>, ottenuta stringendo la figura fra due pile di rettangoli. Se le due pile si incontrano, l’area esiste.' },
'l12b': { filo: 'Qui succede il colpo di scena del corso: calcolare aree e fare derivate sono <b>due operazioni inverse</b>. Da questo momento un’area si calcola cercando una primitiva.' },
'l12c': { filo: 'Con la tabella delle derivate letta al contrario fai già molti integrali. L’altra metà del lavoro è <b>guardare la funzione prima di partire</b>: moduli, simmetrie, punti proibiti.' },
'l12d': { filo: 'La regola del prodotto, letta al contrario. Serve quando hai <b>due fattori</b> e uno dei due diventa più semplice se lo derivi.' },
'l12e': { filo: 'La regola della catena, letta al contrario. Serve quando dentro l’integrale vedi una funzione <b>insieme alla sua derivata</b>.' },

'l12a-1': { domanda: 'Che area misura un integrale, e quando viene negativa?', pezzi: [
 ['p', 'Vai a 2 m/s per 2 secondi: hai fatto 4 metri. Nel grafico velocità e tempo quel 4 è l’area di un rettangolo. Se poi torni indietro la velocità è negativa, e quei metri si <b>tolgono</b>. L’integrale è questo: un’area che tiene conto del segno.'],
 ['f', '∫_{a}^{b} f(x) dx', [['a, b', 'estremi di integrazione'], ['f', 'la funzione da integrare (integranda)'], ['dx', 'dice qual è la variabile'], ['x', 'è muta: con t al suo posto il numero non cambia']]],
 ['p', 'Per ora chiediamo due cose: <b>f limitata</b> e <b>intervallo limitato</b>. Allora l’integrale si dice proprio. Se manca una delle due è improprio, e si tratta a parte.'],
 ['h', 'Si parte dai rettangoli'],
 ['f', '∫_{a}^{b} k dx = k·(b − a)', [['k', 'costante, di qualunque segno']]],
 ['p', 'Una <b>funzione a scalino</b> (o semplice) è costante a pezzi: scegli una partizione a = x₀ < x₁ < … < x_n = b, e su ogni pezzo la funzione ha un solo valore. L’integrale è la somma di «valore × lunghezza». Che valore ha nei punti di confine non importa: un punto non ha larghezza.'],
 ['fig', figSegno(), 'Sopra l’asse si somma, sotto si toglie: 4 − 2 + 2 = 4.'],
 ['es', 'a scalino (costruito)', 'f vale 3 su [0, 2[, −5 su [2, 3[ e 1 su [3, 7].', ['3·2 = 6.', '−5·1 = −5.', '1·4 = 4.'], '6 − 5 + 4 = 5.'],
 ['f', '∫_{b}^{a} f(x) dx = −∫_{a}^{b} f(x) dx,   ∫_{a}^{a} f(x) dx = 0', [['perché', 'è una convenzione: percorri l’intervallo al contrario']]],
 ['err', 'Dire che l’integrale «è l’area». Se f cambia segno non lo è: ∫_{−1}^{1} x dx = 0, ma la figura c’è eccome. Per l’area vera serve ∫ |f|.'],
 ['ricorda', ['Le due richieste dell’integrale proprio.', 'La costante: k(b − a).', 'Che cos’è una funzione a scalino.', 'Che cosa succede scambiando gli estremi.', 'Area con segno e area vera.']],
 ['prova', [['Integrale di −2 da 1 a 4?', '−6.'], ['Integrale di 5 da 3 a 1?', '−10.'], ['Se cambi f in un solo punto, l’integrale cambia?', 'No.']]]
] },

'l12a-2': { domanda: 'Come si misura l’area sotto una curva, che non è fatta di rettangoli?', pezzi: [
 ['p', 'La stringi. Metti dei rettangoli <b>sotto</b> la curva: la loro area è troppo piccola. Mettine altri <b>sopra</b>: è troppo grande. Poi li fai sempre più stretti. Se le due stime si incontrano, quel numero è l’area.'],
 ['fig', figSotto(), 'La curva sta in trappola fra φ e ψ.'],
 ['f', 'I⁻ = sup{ ∫_{a}^{b} φ dx : φ a scalino, φ ≤ f }', [['I⁻', 'integrale inferiore: la migliore stima da sotto']]],
 ['f', 'I⁺ = inf{ ∫_{a}^{b} ψ dx : ψ a scalino, ψ ≥ f }', [['I⁺', 'integrale superiore: la migliore stima da sopra']]],
 ['p', 'Qui serve <b>f limitata</b>: se |f| ≤ M, le costanti −M e M sono una φ e una ψ, quindi i due insiemi non sono vuoti e i due numeri esistono.'],
 ['f', 'f è integrabile su [a, b]  ⟺  I⁻ = I⁺', [['valore', 'il numero comune è ∫_{a}^{b} f(x) dx']]],
 ['p', 'Vale sempre <b>I⁻ ≤ I⁺</b>, perché ogni φ sta sotto ogni ψ. Il problema è solo se fra i due resta un buco.'],
 ['h', 'La stessa cosa, con le partizioni'],
 ['p', 'Fissata la partizione, il rettangolo più alto che sta sotto f sull’i-esimo pezzo è alto quanto l’<b>inf</b> di f lì; il più basso che sta sopra è alto quanto il <b>sup</b>. Sommando «inf × lunghezza» e «sup × lunghezza» trovi la somma inferiore e quella superiore di Riemann. Il sup delle prime è I⁻, l’inf delle seconde è I⁺.'],
 ['f', 'per ogni ε > 0 esistono φ ≤ f ≤ ψ a scalino con ∫_{a}^{b} ψ dx − ∫_{a}^{b} φ dx ≤ ε', [['a che serve', 'è la forma comoda nelle dimostrazioni: basta trovare due scale vicine']]],
 ['h', 'Una funzione che non si lascia misurare'],
 ['es', 'razionali e irrazionali (da lezione)', 'Su [0, 2]: f(x) = 0 se x è razionale, 1 se è irrazionale.', ['In ogni pezzetto, per quanto corto, ci sono razionali e irrazionali.', 'Quindi inf = 0 e sup = 1 dappertutto.', 'I⁻ = 0·2 = 0, I⁺ = 1·2 = 2.'], 'I⁻ < I⁺: non è integrabile.'],
 ['es', 'x² con quattro pezzi (costruito)', 'f(x) = x² su [0, 1], partizione in 4 parti uguali.', ['f cresce: inf a sinistra, sup a destra di ogni pezzo.', 'Da sotto: (0 + 1 + 4 + 9)/64 = 14/64 ≈ 0,219.', 'Da sopra: (1 + 4 + 9 + 16)/64 = 30/64 ≈ 0,469.'], 'Il valore vero, 1/3, sta in mezzo.'],
 ['err', 'Pensare che ogni funzione limitata sia integrabile. Limitata serve per <b>poter porre</b> la domanda; la risposta può essere no.'],
 ['ricorda', ['Le definizioni di I⁻ e I⁺.', 'Dove serve f limitata.', 'Integrabile = si incontrano.', 'La forma con ε.', 'L’esempio con i razionali.']],
 ['prova', [['Che relazione c’è sempre fra I⁻ e I⁺?', 'I⁻ ≤ I⁺.'], ['Aggiungendo punti alla partizione, la somma inferiore?', 'Cresce o resta uguale.'], ['Se f = 7 costante, I⁻ e I⁺?', 'Uguali: 7(b − a).']]]
] },

'l12a-3': { domanda: 'Come fai a sapere, senza conti, che una funzione è integrabile?', pezzi: [
 ['p', 'Controllare la definizione ogni volta sarebbe un incubo. Per fortuna ci sono tre famiglie già garantite, e coprono quasi tutto quello che incontri.'],
 ['tab', ['famiglia', 'esempio su [0, 3]'], [['<b>continue</b>', 'e^x·cos x'], ['<b>monotone</b>, anche debolmente', 'la parte intera di x'], ['<b>continue a tratti</b>: un numero finito di salti', 'x² fino a 1, poi 5 − x']]],
 ['p', 'Sempre su un intervallo [a, b] chiuso e limitato, con f limitata. I salti devono essere salti veri, con limiti finiti da una parte e dall’altra.'],
 ['h', 'Perché le crescenti sono integrabili'],
 ['p', 'È la dimostrazione da sapere, ed è bella perché si vede. Fra la scala di sopra e quella di sotto restano dei rettangolini. Fai scivolare tutti di lato: si impilano in <b>una colonna sola</b>, larga quanto un pezzo e alta f(b) − f(a).'],
 ['fig', figMono(), 'L’errore totale è una colonna: più pezzi fai, più è stretta.'],
 ['passi', 'La dimostrazione', [['x_i = a + i(b − a)/n', 'divido in n parti uguali'], ['φ = f(x_i),  ψ = f(x_{i+1}) sul pezzo i', 'f cresce: il minimo è a sinistra, il massimo a destra'], ['∫ψ − ∫φ = (b − a)/n · Σ_{i=0}^{n−1} (f(x_{i+1}) − f(x_i))', 'stessa larghezza per tutti: la raccolgo'], ['= (b − a)/n · (f(b) − f(a))', 'somma telescopica: restano solo gli estremi'], ['≤ ε per n grande', 'il numeratore è fisso. Fatto']]],
 ['es', 'quanti pezzi servono (costruito)', 'f(x) = √x su [0, 4], errore al più 1/100.', ['(b − a)(f(b) − f(a))/n = 4·2/n = 8/n.', '8/n ≤ 1/100 se n ≥ 800.'], 'Bastano 800 pezzi uguali.'],
 ['int', 'Una funzione monotona può avere infiniti salti ed essere lo stesso integrabile. Quindi «numero finito di salti» è una condizione che basta, non una che serve.'],
 ['err', 'Usare «è continua, quindi integrabile» per 1/x su [0, 1]. In 0 non è definita e vicino a 0 non è limitata: il teorema chiede la continuità su <b>tutto</b> [a, b].'],
 ['ricorda', ['Le tre famiglie.', 'La costruzione di φ e ψ per f crescente.', 'La somma telescopica.', 'L’errore (b − a)(f(b) − f(a))/n.', 'Perché 1/x su [0, 1] è fuori.']],
 ['prova', [['La parte intera su [0, 10] è integrabile?', 'Sì: è monotona, e ha un numero finito di salti.'], ['E una decrescente?', 'Sì: −f è crescente.'], ['Una integrabile è per forza continua?', 'No.']]]
] },

'l12a-4': { domanda: 'Quali regole puoi usare con gli integrali, e quale sembra vera ma non lo è?', pezzi: [
 ['p', 'Le regole sono quelle che ti aspetti da un’area. Valgono per f e g integrabili su [a, b], con a < b.'],
 ['f', '∫_{a}^{b} (αf + βg) dx = α∫_{a}^{b} f dx + β∫_{a}^{b} g dx', [['nome', 'linearità: somme e costanti escono'], ['α, β', 'numeri, non funzioni di x']]],
 ['f', '∫_{a}^{b} f dx = ∫_{a}^{c} f dx + ∫_{c}^{b} f dx', [['c', 'anche fuori da [a, b], purché f sia integrabile su tutto l’intervallo che serve']]],
 ['fig', figSpezza(), 'Tagliare la figura non cambia l’area.'],
 ['f', 'f ≤ g su [a, b]  ⟹  ∫_{a}^{b} f dx ≤ ∫_{a}^{b} g dx', [['nome', 'monotonia'], ['attento', 'vale con a < b: con gli estremi scambiati si rovescia']]],
 ['f', '|∫_{a}^{b} f dx| ≤ ∫_{a}^{b} |f| dx', [['perché', 'a sinistra le parti negative si compensano con le positive, a destra no']]],
 ['passi', 'Da dove viene quella col modulo', [['−|f| ≤ f ≤ |f|', 'sempre vero'], ['−∫|f| ≤ ∫f ≤ ∫|f|', 'monotonia e linearità'], ['|∫f| ≤ ∫|f|', 'è la stessa cosa scritta con il modulo']]],
 ['h', 'Con il prodotto no'],
 ['p', 'Se f e g sono integrabili lo è anche fg. Ma <b>non c’è una formula</b>: su [0, 1], ∫ x dx = 1/2, eppure ∫ x·x dx = 1/3 e non 1/4.'],
 ['es', 'stimare senza calcolare (costruito)', 'Quanto può valere ∫_{0}^{2} 1/(1 + x⁴) dx?', ['Su [0, 2]: 1/17 ≤ 1/(1 + x⁴) ≤ 1.', 'Integro le costanti: 2/17 ≤ I ≤ 2.'], 'Sta fra 2/17 ≈ 0,118 e 2.'],
 ['es', 'spezzare con c fuori (costruito)', '∫_{0}^{5} f = 7 e ∫_{0}^{8} f = 3. Trova ∫_{5}^{8} f.', ['3 = 7 + ∫_{5}^{8} f.'], '−4.'],
 ['err', 'Portare fuori una x: ∫ x·f(x) dx <b>non</b> è x·∫ f(x) dx. Escono solo i numeri che non dipendono dalla variabile di integrazione.'],
 ['ricorda', ['Linearità.', 'Spezzare in c.', 'Monotonia, con a < b.', 'La disuguaglianza col modulo e la sua prova.', 'Prodotto: integrabile, ma senza formula.']],
 ['prova', [['Se f ≥ 0 su [a, b], che cosa sai dell’integrale?', 'È ≥ 0.'], ['Se ∫f = 0, f è nulla?', 'No: può cambiare segno.'], ['∫ (3f − 2) su [0, 1] se ∫f = 4?', '10.']]]
] },

'l12b-1': { domanda: 'Se conosci la derivata, quanto sai della funzione?', pezzi: [
 ['p', 'Il contachilometri dice a ogni istante quanto vai veloce. Da lì ricostruisci <b>quanta strada</b> hai fatto, ma non <b>da dove sei partito</b>. Alla funzione di partenza manca sempre solo un numero.'],
 ['f', 'F è una primitiva di f su I  ⟺  F′(x) = f(x) per ogni x in I', [['I', 'intervallo']]],
 ['fig', figPrim(), 'Stessa derivata x: cambia solo l’altezza.'],
 ['f', 'F₁′ = F₂′ su un intervallo  ⟹  F₁ = F₂ + k', [['k', 'una costante, la stessa per tutto l’intervallo']]],
 ['passi', 'Perché', [['h = F₁ − F₂,  h′ = 0', 'per ipotesi'], ['h(x) − h(y) = h′(c)(x − y)', 'Lagrange fra x e y: c sta nel mezzo, quindi nell’intervallo'], ['= 0', 'h ha lo stesso valore ovunque']]],
 ['h', 'Se c’è un buco, le costanti sono due'],
 ['p', '1/x² è definita per x ≠ 0: due semirette, non un intervallo. Su ciascuna puoi alzare o abbassare la primitiva <b>per conto suo</b>.'],
 ['es', 'due costanti (da lezione)', 'F(x) = −1/x + 1 per x > 0 e −1/x − 4 per x < 0.', ['F′ = 1/x² da tutte e due le parti.', 'Ma F(x) + 1/x vale 1 a destra e −4 a sinistra.'], 'È una primitiva, e non è della forma −1/x + k con un k solo.'],
 ['es', 'trovare la costante (costruito)', 'F′(x) = 3x² − 2 su ℝ e F(1) = 5.', ['F(x) = x³ − 2x + k.', 'F(1) = −1 + k = 5, quindi k = 6.'], 'F(x) = x³ − 2x + 6.'],
 ['err', 'Scrivere «+ k» una volta sola su un dominio spezzato. Per 1/x su x ≠ 0 le primitive sono log|x| + k₁ a destra e log|x| + k₂ a sinistra.'],
 ['ricorda', ['Definizione di primitiva.', 'Due primitive differiscono per una costante.', 'La prova con Lagrange.', 'Dove serve l’intervallo.', 'L’esempio 1/x².']],
 ['prova', [['Una primitiva di 0?', 'Qualunque costante.'], ['sen² x e −cos² x: stessa derivata?', 'Sì: differiscono di 1.'], ['Come controlli una primitiva?', 'La derivo.']]]
] },

'l12b-2': { domanda: 'Esiste un istante in cui vai esattamente alla tua velocità media?', pezzi: [
 ['p', 'Hai fatto 100 km in un’ora. Il tachimetro parte da 0, a tratti segna 130, ma varia <b>senza salti</b>: da qualche parte deve passare per 100. Il teorema è questo.'],
 ['f', 'f continua su [a, b]  ⟹  esiste c in [a, b] con f(c) = 1/(b − a) · ∫_{a}^{b} f(x) dx', [['a destra', 'valor medio di f su [a, b]'], ['c', 'può non essere unico']]],
 ['p', 'In figura: il valor medio è l’altezza del <b>rettangolo</b> con la stessa base e la stessa area.'],
 ['fig', figMedia(), 'Il rettangolo giallo ha la stessa area della parte sotto la curva.'],
 ['passi', 'Dimostrazione', [['m ≤ f(x) ≤ M', 'Weierstrass: f continua su [a, b] ha minimo m e massimo M'], ['m(b − a) ≤ ∫_{a}^{b} f dx ≤ M(b − a)', 'monotonia dell’integrale'], ['m ≤ μ ≤ M', 'divido per b − a > 0. μ è la media'], ['esiste c con f(c) = μ', 'valori intermedi: f assume tutto ciò che sta fra m e M']]],
 ['p', 'Nota i tre ingredienti: due teoremi sulle funzioni continue e una proprietà dell’integrale. Se all’orale te li ricordi in ordine, la dimostrazione si scrive da sola.'],
 ['es', 'trovare c (costruito)', 'f(x) = x² su [0, 6].', ['∫ = 6³/3 = 72.', 'Media: 72/6 = 12.', 'c² = 12.'], 'c = 2√3 ≈ 3,46: non è il punto di mezzo.'],
 ['err', 'Usarlo senza continuità. Se f vale 0 su [0, 1] e 2 su ]1, 2], la media è 1 e f non vale <b>mai</b> 1.'],
 ['ricorda', ['Enunciato, con «continua».', 'Il rettangolo equivalente.', 'Weierstrass, monotonia, valori intermedi.', 'c non è unico.', 'Il controesempio.']],
 ['prova', [['Media di una costante k?', 'k, e ogni c va bene.'], ['Media di sen x su [0, 2π]?', '0.'], ['Media di x su [a, b]?', '(a + b)/2.']]]
] },

'l12b-3': { domanda: 'Che cosa c’entrano le aree con le derivate?', pezzi: [
 ['p', 'Prendi l’area sotto f da a fino a x, e chiamala F(x). Ora spingi il bordo destro avanti di pochissimo, h. L’area guadagna una striscia larga h e alta circa f(x). Quindi la crescita di F, divisa per h, è circa <b>f(x)</b>. Cioè F′ = f.'],
 ['fig', figTFC(), 'L’area cresce alla velocità dell’altezza.'],
 ['f', 'f continua su [a, b],  F(x) = ∫_{a}^{x} f(t) dt   ⟹   F′(x) = f(x)', [['F', 'funzione integrale'], ['t', 'variabile muta: x è già l’estremo, serve un’altra lettera']]],
 ['passi', 'Dimostrazione', [['(F(x + h) − F(x))/h = 1/h · ∫_{x}^{x+h} f(t) dt', 'spezzo l’area: resta la striscia'], ['= f(c_h),  con c_h fra x e x + h', 'teorema della media, sulla striscia'], ['c_h → x per h → 0', 'carabinieri'], ['f(c_h) → f(x)', 'qui serve f continua. Fatto']]],
 ['h', 'La formula che userai per sempre'],
 ['f', '∫_{a}^{b} f(x) dx = G(b) − G(a) = [G(x)]_{a}^{b}', [['G', 'una primitiva di f qualunque, su tutto [a, b]'], ['f', 'continua su [a, b]']]],
 ['p', 'Perché va bene una qualunque: G = F + k, e nella differenza k si cancella. F, poi, parte da F(a) = 0. Per calcolare un’area basta indovinare una funzione che derivata dia f.'],
 ['es', 'studiare F senza calcolarla (costruito)', 'F(x) = ∫_{0}^{x} (t − 3)·e^{t²} dt.', ['F(0) = 0.', 'F′(x) = (x − 3)·e^{x²}: negativa prima di 3, positiva dopo.', 'Una formula di F con le funzioni che conosci non c’è, e non serve.'], 'F decresce fino a 3, poi cresce: minimo in x = 3.'],
 ['es', 'due conti veloci (costruito)', '∫_{1}^{2} 3x² dx e ∫_{0}^{π} sen x dx.', ['[x³]_{1}^{2} = 8 − 1.', '[−cos x]_{0}^{π} = 1 + 1.'], '7 e 2.'],
 ['err', 'Usare G(b) − G(a) quando G salta dentro [a, b]. Deve essere G′ = f su <b>tutto</b> l’intervallo, senza buchi.'],
 ['ricorda', ['La striscia di larghezza h.', 'Enunciato con f continua.', 'La dimostrazione con la media.', 'Perché la costante non conta.', 'F(a) = 0.']],
 ['prova', [['Derivata di ∫_{5}^{x} log(1 + t²) dt?', 'log(1 + x²).'], ['Derivata di ∫_{x}^{5} f(t) dt?', '−f(x).'], ['Ogni funzione continua ha una primitiva?', 'Sì: la sua funzione integrale.']]]
] },

'l12c-1': { domanda: 'Quali integrali fai subito, senza nessuna tecnica?', pezzi: [
 ['p', 'Due tipi: quelli in cui <b>riconosci la figura</b>, e quelli in cui <b>riconosci la derivata</b>.'],
 ['h', 'La figura'],
 ['p', 'y = √(4 − x²) sembra brutta, ma elevando al quadrato è x² + y² = 4: il cerchio di raggio 2. Da 0 a 2 ne prendi un quarto.'],
 ['fig', figGeo(), 'L’integrale di √(4 − x²) da 0 a 2 è π, senza primitive.'],
 ['h', 'La tabella'],
 ['tab', ['funzione', 'una primitiva', 'quando'], [['x^α', 'x^{α+1}/(α + 1)', 'α ≠ −1'], ['1/x', 'log|x|', 'x ≠ 0'], ['e^x', 'e^x', ''], ['a^x', 'a^x/log a', 'a > 0, a ≠ 1'], ['cos x', 'sen x', ''], ['sen x', '−cos x', 'attento al segno'], ['cosh x', 'senh x', ''], ['senh x', 'cosh x', 'qui niente segno'], ['1/(1 + x²)', 'arctg x', ''], ['1/√(1 − x²)', 'arcsen x', 'in ]−1, 1[']]],
 ['p', 'Perché <b>log|x|</b> col modulo: per x < 0 la derivata di log(−x) è 1/(−x)·(−1) = 1/x. Funziona anche a sinistra dello zero.'],
 ['p', 'Con un numero davanti alla x si aggiusta: la derivata di e^{3x} è 3e^{3x}, quindi una primitiva di e^{3x} è e^{3x}/3. Vale lo stesso per sen(3x) e cos(3x).'],
 ['es', 'polinomio (costruito)', '∫_{−1}^{2} (6x² − 2x) dx.', ['Primitiva: 2x³ − x².', 'In 2: 16 − 4 = 12.', 'In −1: −2 − 1 = −3.'], '12 − (−3) = 15.'],
 ['es', 'x a sinistra dello zero (costruito)', '∫_{−e}^{−1} 1/x dx.', ['[log|x|]: log 1 − log e.'], '−1: giusto che sia negativo, lì 1/x è sotto l’asse.'],
 ['idea', 'Due controlli da dieci secondi: <b>deriva</b> la primitiva, e guarda il <b>segno</b> del risultato. Funzione positiva e integrale negativo: c’è un errore.'],
 ['err', 'Perdere il segno sostituendo un estremo negativo: si toglie tutta la parentesi F(a). Scrivila sempre: F(b) − (F(a)).'],
 ['ricorda', ['La tabella, a memoria.', 'Perché log|x|.', 'Come aggiusti e^{ax}.', 'Il quarto di cerchio.', 'I due controlli.']],
 ['prova', [['Primitiva di √x?', '(2/3)·x^{3/2}.'], ['Primitiva di 1/x²?', '−1/x.'], ['Primitiva di cos(2x)?', 'sen(2x)/2.']]]
] },

'l12c-2': { domanda: 'Che cosa guardi prima di scrivere una primitiva?', pezzi: [
 ['p', 'Tre cose, in quest’ordine: la funzione è <b>limitata</b> su tutto l’intervallo? C’è una <b>simmetria</b>? C’è un <b>modulo</b>?'],
 ['h', '1. È un integrale proprio?'],
 ['es', 'il falso zero (da lezione)', '«∫_{−1}^{1} 1/x³ dx = [−1/(2x²)]_{−1}^{1} = 0».', ['In 0 la funzione non è definita, e lì vicino va a ±∞.', 'La primitiva non vale su tutto [−1, 1].', 'La formula F(b) − F(a) non si può usare.'], 'Il conto è sbagliato: non è un integrale proprio.'],
 ['h', '2. C’è una simmetria?'],
 ['f', 'f dispari:  ∫_{−a}^{a} f dx = 0,    f pari:  ∫_{−a}^{a} f dx = 2∫_{0}^{a} f dx', [['serve', 'f integrabile e intervallo simmetrico rispetto a 0']]],
 ['p', 'È un regalo: ∫_{−3}^{3} x⁵·cos x dx fa 0 senza cercare niente. Dispari per pari dà dispari.'],
 ['h', '3. C’è un modulo?'],
 ['p', 'Un modulo non ha una primitiva comoda. Trova dove l’argomento <b>cambia segno</b>, spezza lì, e in ogni pezzo togli il modulo con il segno giusto.'],
 ['fig', figMod(), 'Da 0 a 1 il modulo ribalta la curva.'],
 ['es', 'spezzare (costruito)', '∫_{0}^{2} |x² − 1| dx.', ['Prima di 1 l’argomento è negativo: |x² − 1| = 1 − x².', '∫_{0}^{1} (1 − x²) dx = 2/3.', '∫_{1}^{2} (x² − 1) dx = 7/3 − 1 = 4/3.'], '2/3 + 4/3 = 2. Senza modulo veniva 2/3.'],
 ['es', 'con il seno (da lezione)', '∫_{0}^{π/2} |1/2 − sen x| dx.', ['Cambia segno in π/6.', 'Primo pezzo: π/12 + √3/2 − 1.', 'Secondo pezzo: √3/2 − π/6.'], '√3 − 1 − π/12 ≈ 0,470.'],
 ['err', 'Mettere il modulo fuori: |∫ f| e ∫ |f| sono uguali solo se f <b>non cambia segno</b> su [a, b].'],
 ['ricorda', ['I tre controlli in ordine.', 'Perché 1/x³ su [−1, 1] non si fa così.', 'Pari e dispari.', 'Come si spezza un modulo.', 'Quando |∫f| = ∫|f|.']],
 ['prova', [['∫ di sen³ x da −π a π?', '0.'], ['∫ di |x| da −2 a 2?', '4.'], ['∫ di x² + x da −1 a 1?', '2/3.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
