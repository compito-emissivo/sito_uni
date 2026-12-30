/* Teoria del Blocco 5 di Analisi, seconda parte · lezioni 32-34 della prof.ssa Ghisi (regole di derivazione, tabella, De L'Hôpital).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b5_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function figProd() { var q = function (x, y, w, h, c, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" fill-opacity="' + o + '" stroke="' + c + '" stroke-width="1.6"/>'; }; return T.svg(330, 206, 'Rettangolo di lati f e g: crescendo un poco si aggiungono due strisce e un angolino trascurabile.', q(60, 56, 170, 110, C.p, 0.12) + q(230, 56, 34, 110, C.d, 0.3) + q(60, 30, 170, 26, C.ok, 0.3) + q(230, 30, 34, 26, C.s, 0.4) + s(145, 116, 'f·g', { a: 'middle', b: 1, c: C.p }) + s(145, 48, 'f·(aumento di g)', { a: 'middle', b: 1, g: 13 }) + s(145, 186, 'f', { a: 'middle', b: 1 }) + s(247, 186, '+f′h', { a: 'middle', b: 1, c: C.d }) + s(48, 116, 'g', { a: 'end', b: 1 }) + s(52, 48, '+g′h', { a: 'end', b: 1, c: C.ok }) + s(272, 48, 'o(h)', { b: 1, c: C.s })); }
function figInv() { var a = 1.2, b = 1.44; return D.piano({ w: 330, h: 250, alt: 'Grafico di x al quadrato e della sua inversa, simmetrici: nei punti corrispondenti le pendenze sono una l’inverso dell’altra.', x: [-0.35, 3.1], y: [-0.4, 2.5], nx: 'x', ny: '', curve: [{ f: function (x) { return x; }, da: 0, a: 2.4, c: C.mu, tr: 1, w: 1.5 }, { f: function (x) { return x * x; }, da: 0, a: 1.55, c: C.p }, { f: M.sqrt, da: 0, a: 2.9, c: C.s }, { f: function (x) { return b + 2.4 * (x - a); }, da: 0.75, a: 1.6, c: C.d, w: 1.8 }, { f: function (x) { return a + (x - b) / 2.4; }, da: 0.5, a: 2.6, c: C.ok, w: 1.8 }], punti: [[a, b, C.p, 0, 5], [b, a, C.s, 0, 5]], testi: [[0.12, 1.75, 'pendenza m', { c: C.d, b: 1 }], [1.75, 0.95, 'pendenza 1/m', { c: C.ok, b: 1 }], [0.68, 2.3, 'f', { c: C.p, b: 1 }], [2.75, 1.42, 'f⁻¹', { c: C.s, b: 1 }]] }); }
function figSenCos() { return D.piano({ w: 330, h: 190, alt: 'Seno e sotto coseno: dove il seno ha tangente orizzontale il coseno vale zero.', x: [-0.5, 7.2], y: [-1.7, 1.8], nx: 'x', ny: '', seg: [[M.PI / 2, 0, M.PI / 2, 1, C.mu, 1], [1.5 * M.PI, 0, 1.5 * M.PI, -1, C.mu, 1], [1, 1, 2.14, 1, C.ok, 0], [4.14, -1, 5.28, -1, C.ok, 0]], curve: [{ f: M.sin, da: 0, a: 6.9, c: C.p }, { f: M.cos, da: 0, a: 6.9, c: C.d }], testi: [[0.92, -0.38, 'π/2', {}], [2.8, -0.38, 'π', {}], [3.75, 0.16, '3π/2', {}], [2.3, 1, 'f = sen x', { c: C.p, b: 1 }], [5, 1.3, 'f′ = cos x', { c: C.d, b: 1 }]] }); }
function figPot() { var e = M.E; return [D.piano({ w: 190, h: 170, alt: 'x alla x: minimo in 1 su e.', x: [-0.25, 1.8], y: [-0.35, 2.5], nx: '', ny: '', tx: [[1 / e, '1/e']], seg: [[1 / e, 0, 1 / e, 0.692, C.mu, 1]], curve: [{ f: function (x) { return M.pow(x, x); }, da: 0.001, a: 1.65, c: C.p }], punti: [[1 / e, 0.692, C.s, 0, 4]], testi: [[0.6, 1.6, 'x^x', { c: C.p, b: 1 }]] }), D.piano({ w: 190, h: 170, alt: 'x alla 1 su x: massimo in e.', x: [-0.8, 7], y: [-0.25, 1.9], nx: '', ny: '', tx: [[e, 'e']], seg: [[e, 0, e, 1.4447, C.mu, 1]], curve: [{ f: function (x) { return M.pow(x, 1 / x); }, da: 0.12, a: 6.6, c: C.d }], punti: [[e, 1.4447, C.s, 0, 4]], testi: [[3.4, 1.62, 'x^{1/x}', { c: C.d, b: 1 }]] })]; }
function figLog() { return [D.piano({ w: 190, h: 170, alt: 'Logaritmo del valore assoluto di x: due rami simmetrici.', x: [-3, 3], y: [-2.6, 1.9], nx: '', ny: '', curve: [{ f: function (x) { return M.log(-x); }, da: -2.8, a: -0.09, c: C.d }, { f: M.log, da: 0.09, a: 2.8, c: C.p }], testi: [[0.25, 1.4, 'log|x|', { b: 1 }], [-2.9, -0.65, 'scende', { c: C.d, b: 1 }], [1.1, -0.65, 'sale', { c: C.p, b: 1 }]] }), D.piano({ w: 190, h: 170, alt: 'La derivata 1 su x: negativa a sinistra, positiva a destra.', x: [-3, 3], y: [-4, 4], nx: '', ny: '', curve: [{ f: function (x) { return 1 / x; }, da: -2.8, a: -0.27, c: C.d }, { f: function (x) { return 1 / x; }, da: 0.27, a: 2.8, c: C.p }], testi: [[0.9, 2.2, '1/x', { b: 1 }], [-2.8, 0.6, 'negativa', { c: C.d, b: 1 }]] })]; }
function figSucc() { return D.piano({ w: 330, h: 220, alt: 'La funzione x al cubo meno 3x, la sua derivata e la derivata seconda.', x: [-2.3, 2.7], y: [-6.5, 6.5], nx: 'x', ny: '', curve: [{ f: function (x) { return x * x * x - 3 * x; }, da: -2.2, a: 2.2, c: C.p }, { f: function (x) { return 3 * x * x - 3; }, da: -1.72, a: 1.72, c: C.d }, { f: function (x) { return 6 * x; }, da: -1, a: 1, c: C.ok }], testi: [[0.74, 0.45, '1', {}], [-0.92, 0.45, '−1', {}], [2.2, 3.2, 'f', { c: C.p, b: 1 }], [-2.05, 5.2, 'f′', { c: C.d, b: 1 }], [0.55, 5.2, 'f″', { c: C.ok, b: 1 }]] }); }
function figHop() { return D.piano({ w: 330, h: 210, alt: 'x più coseno di x, fratto x, si smorza verso 1, mentre il rapporto delle derivate oscilla per sempre fra 0 e 2.', x: [-1.5, 31], y: [-0.55, 2.9], nx: 'x', ny: '', ty: [[1, '1']], seg: [[0, 1, 30, 1, C.mu, 1]], curve: [{ f: function (x) { return 1 - M.sin(x); }, da: 0, a: 30, c: C.d, w: 1.6 }, { f: function (x) { return (x + M.cos(x)) / x; }, da: 0.75, a: 30, c: C.ok }], testi: [[3, 2.5, 'f/g → 1', { c: C.ok, b: 1 }], [13, 2.5, 'f′/g′ oscilla sempre', { c: C.d, b: 1 }]] }); }
function figMet() { var f = function (x) { return (x * (M.exp(x) - M.cos(x) - x) + x * x * x) / x / x / x; }; return D.piano({ w: 330, h: 210, alt: 'La funzione vicino a zero va a 2, non a 1 e non a 3 mezzi.', x: [-1.3, 1.7], y: [-0.4, 2.9], nx: 'x', ny: '', ty: [[1, '1'], [1.5, '3/2']], seg: [[0, 1, 1.5, 1, C.d, 1], [0, 1.5, 1.5, 1.5, C.d, 1]], curve: [{ f: f, da: -1.2, a: -0.02, c: C.ok }, { f: f, da: 0.02, a: 1.5, c: C.ok }], punti: [[0, 2, C.ok, 1, 5]], testi: [[0.4, 2.5, 'il limite vero: 2', { c: C.ok, b: 1 }], [0.3, 1.62, 'con gli equivalenti', { c: C.d, g: 13 }], [0.3, 0.72, 'con i pezzi separati', { c: C.d, g: 13 }]] }); }

SITO.teoria('analisi', 'b5', {
'l32': { filo: 'Nessuno deriva con il rapporto incrementale tutti i giorni. Bastano poche derivate di base e le regole per combinarle. Qui vedi da dove vengono le regole: quasi tutte escono da «f(x + h) = f(x) + f′(x)·h + o(h)».' },
'l33': { filo: 'Pratica. Il punto delicato non sono le derivate lunghe ma tre casi: la x sia alla base sia all’esponente, il logaritmo con x negativo, i pezzi da tenere insieme nella composta.' },
'l34': { filo: 'De L’Hôpital è comodo e pericoloso: funziona soltanto con le ipotesi, e spesso non è la strada più corta. L’ultima pagina è la più utile del blocco: quattro metodi sullo stesso limite, due danno un numero sbagliato.' },

'l32-1': { domanda: 'Perché la derivata di un prodotto non è il prodotto delle derivate?', pezzi: [
 ['p', 'Pensa a un rettangolo di lati f e g. Se tutti e due crescono un po’, l’area aumenta di <b>due strisce</b>: una perché cresce f, l’altra perché cresce g. Poi c’è un angolino, piccolissimo, che è l’aumento di f per l’aumento di g. L’angolino è trascurabile, le strisce no.'],
 ['fig', figProd(), 'Le strisce danno f′g e fg′. L’angolino è dell’ordine di h²: diviso h va a 0.'],
 ['tab', ['funzione', 'derivata', 'condizione'], [['f + g', 'f′ + g′', ''], ['a·f', 'a·f′', 'a numero fisso'], ['f·g', 'f′·g + f·g′', ''], ['1/f', '−f′/f²', 'f(x) ≠ 0'], ['f/g', '(f′·g − f·g′)/g²', 'g(x) ≠ 0']]],
 ['p', 'In tutte: f e g derivabili in x. La conclusione comprende anche che la combinazione è derivabile.'],
 ['passi', 'prodotto', [['(f(x + h)g(x + h) − f(x)g(x))/h', 'rapporto incrementale di f·g'], ['aggiungo e tolgo f(x)·g(x + h) sopra', 'il trucco: serve a separare i due aumenti'], ['= (f(x + h) − f(x))/h · g(x + h) + f(x)·(g(x + h) − g(x))/h', 'raccolgo'], ['→ f′(x)·g(x) + f(x)·g′(x)', 'g(x + h) → g(x) perché g, derivabile, è continua']]],
 ['p', 'A lezione si aggiunge e si toglie il termine con f(x₀) e g(x) invece di g(x + h): è la stessa idea con l’altra scrittura.'],
 ['passi', 'reciproco e quoziente', [['(1/f(x + h) − 1/f(x))/h = −((f(x + h) − f(x))/h)/(f(x + h)·f(x))', 'denominatore comune'], ['→ −f′(x)/f(x)²', 'f è continua e diversa da 0 vicino a x'], ['f/g = f·(1/g)', 'il quoziente è un prodotto'], ['f′/g − f·g′/g² = (f′g − fg′)/g²', 'regola del prodotto più reciproco']]],
 ['es', 'due conti (costruito)', 'Deriva x²·log x e (x − 1)/(x² + 1).', ['2x·log x + x²·(1/x) = 2x·log x + x.', '(1·(x² + 1) − (x − 1)·2x)/(x² + 1)².', 'Sopra: x² + 1 − 2x² + 2x = −x² + 2x + 1.'], 'x(2·log x + 1) e (−x² + 2x + 1)/(x² + 1)².'],
 ['err', 'Nel quoziente scambiare l’ordine: sopra c’è f′g <b>meno</b> fg′, non il contrario. Per ricordarlo: prova con f = x, g = 1. Deve uscire 1, non −1.'],
 ['idea', 'Prima di usare la regola del quoziente guarda se puoi evitarla. 5/x³ è 5·x^{−3}: derivata −15·x^{−4}. (x² + 1)/x è x + 1/x: derivata 1 − 1/x².'],
 ['ricorda', ['Le cinque regole.', 'Il rettangolo.', 'Il trucco di aggiungere e togliere.', 'Dove si usa «derivabile ⇒ continua».', 'Come il quoziente viene dal prodotto.']],
 ['prova', [['(x·e^x)′?', '(1 + x)·e^x.'], ['(1/sen x)′?', '−cos x/sen²x.'], ['(f·g·h)′?', 'f′gh + fg′h + fgh′.']]]
] },

'l32-2': { domanda: 'Come si deriva una funzione dentro un’altra?', pezzi: [
 ['p', 'Tre ruote dentate in fila: se la prima fa girare la seconda 3 volte più in fretta, e la seconda fa girare la terza 2 volte più in fretta, in tutto è 6. Le velocità in catena si <b>moltiplicano</b>. Nella composta è lo stesso: la pendenza di quella interna per la pendenza di quella esterna.'],
 ['f', '(g(f(x)))′ = g′(f(x))·f′(x)', [['g′(f(x))', 'derivata della funzione <b>esterna</b>, calcolata nella interna lasciata com’è'], ['f′(x)', 'derivata della funzione <b>interna</b>']]],
 ['passi', 'perché, con gli o piccoli', [['f(x + h) = f(x) + k, con k = f′(x)·h + o(h)', 'f è differenziabile'], ['g(f(x) + k) = g(f(x)) + g′(f(x))·k + o(k)', 'g è differenziabile in f(x)'], ['= g(f(x)) + g′(f(x))·f′(x)·h + o(h)', 'sostituisco k; g′·o(h) e o(k) sono o(h)'], ['il coefficiente di h è g′(f(x))·f′(x)', 'e quel coefficiente è la derivata']]],
 ['p', 'Esempio: sen(x²) ha derivata cos(x²)·2x. Il primo pezzo è il coseno <b>di x²</b>, non di x.'],
 ['h', 'La funzione inversa'],
 ['p', 'Il grafico di f⁻¹ è quello di f riflesso nella retta y = x. La riflessione scambia salita e avanzamento, quindi una pendenza m diventa 1/m.'],
 ['f', '(f⁻¹)′(y₀) = 1/f′(x₀), &nbsp; con y₀ = f(x₀)', [['x₀', 'il punto di partenza: si trova risolvendo f(x₀) = y₀'], ['condizione', 'f invertibile e continua vicino a x₀, f′(x₀) ≠ 0']]],
 ['fig', figInv(), 'La retta rossa sale di m, la verde di 1/m. I due punti sono uno il riflesso dell’altro.'],
 ['p', 'La formula si ritrova derivando f⁻¹(f(x)) = x: viene (f⁻¹)′(f(x))·f′(x) = 1. Questo conto però <b>suppone</b> che f⁻¹ sia derivabile. A lezione la formula è data così, senza dimostrare quella parte.'],
 ['es', 'senza conoscere l’inversa (costruito)', 'f(x) = x + e^x è strettamente crescente. Quanto vale (f⁻¹)′(1)?', ['Cerco x₀ con x₀ + e^{x₀} = 1: x₀ = 0.', 'f′(x) = 1 + e^x, quindi f′(0) = 2.'], '1/2. L’inversa non si sa scrivere, la sua derivata lì sì.'],
 ['err', 'Calcolare 1/f′(y₀) invece di 1/f′(x₀). Nell’esempio darebbe 1/(1 + e). La derivata di f va presa nel punto <b>di partenza</b>, non in quello d’arrivo.'],
 ['idea', 'f⁻¹ non è 1/f. L’inversa di e^x è log x, il reciproco è e^{−x}. La scrittura è infelice, ma è quella che si usa.'],
 ['ricorda', ['La formula della composta, detta a parole.', 'La dimostrazione con h e k.', 'La formula dell’inversa e i due punti x₀, y₀.', 'Perché f′(x₀) ≠ 0.', 'La differenza fra inversa e reciproco.']],
 ['prova', [['(e^{3x})′?', '3·e^{3x}.'], ['(log(cos x))′?', '−sen x/cos x = −tg x.'], ['f(2) = 7, f′(2) = 5: (f⁻¹)′(7)?', '1/5.']]]
] },

'l32-3': { domanda: 'Quali derivate devo sapere a memoria, e quali posso ricostruire?', pezzi: [
 ['p', 'A memoria tutte quelle della tabella: nel compito non c’è tempo di ricavarle. Ma sapere da dove vengono ti salva quando un segno o una radice non torna.'],
 ['tab', ['f', 'f′', 'dove'], [['costante', '0', 'ovunque'], ['x^α', 'α·x^{α−1}', 'x > 0 (di più per certi α)'], ['e^x', 'e^x', 'ovunque'], ['a^x', 'a^x·log a', 'a > 0'], ['log x', '1/x', 'x > 0'], ['sen x', 'cos x', 'ovunque'], ['cos x', '−sen x', 'ovunque'], ['tg x', '1 + tg²x = 1/cos²x', 'cos x ≠ 0'], ['arctg x', '1/(1 + x²)', 'ovunque'], ['arcsen x', '1/√(1 − x²)', '−1 < x < 1'], ['arccos x', '−1/√(1 − x²)', '−1 < x < 1']]],
 ['fig', figSenCos(), 'Un controllo a occhio: dove sen x è orizzontale, cos x vale 0. Dove sen x sale, cos x è positivo.'],
 ['h', 'Da dove vengono'],
 ['passi', 'seno, esponenziale, arcotangente', [['sen(x + h) − sen x = sen x·(cos h − 1) + cos x·sen h', 'formula di addizione'], ['diviso h → sen x·0 + cos x·1 = cos x', 'due limiti notevoli'], ['(e^{x+h} − e^x)/h = e^x·(e^h − 1)/h → e^x', 'raccolgo e^x'], ['arctg: y = tg x, (f⁻¹)′ = 1/(1 + tg²x) = 1/(1 + y²)', 'regola dell’inversa']]],
 ['p', 'Le altre seguono: a^x = e^{x·log a} e x^α = e^{α·log x} con la composta; tg x = sen x/cos x con il quoziente; arcsen y con l’inversa, usando cos x = √(1 − sen²x), positivo fra −π/2 e π/2.'],
 ['p', 'Una domanda della lezione: chi è uguale alla propria derivata? Tutte le <b>k·e^x</b>, compresa la funzione nulla, e nessun’altra su ℝ.'],
 ['h', 'La potenza con x < 0'],
 ['p', 'La dimostrazione con il logaritmo vale per x > 0. Per ∛x con x < 0 scrivi ∛x = −∛(−x) e usa la composta. Viene 1/(3·∛(x²)), la stessa formula. In 0 invece la derivata non esiste.'],
 ['es', 'mettere insieme (costruito)', 'Deriva arctg(√x) per x > 0 e 3^{x²}.', ['1/(1 + (√x)²)·1/(2√x) = 1/(2√x·(1 + x)).', '3^{x²}·log 3·2x.'], '1/(2√x(1 + x)) e 2x·log 3·3^{x²}.'],
 ['err', 'Derivare 2^x come x·2^{x−1}. La regola della potenza vuole la x <b>sotto</b> e l’esponente fisso. Con la x sopra è un esponenziale: 2^x·log 2.'],
 ['idea', 'arcsen x + arccos x = π/2, una costante. Per questo le due derivate sono opposte: se ricordi la prima, la seconda è gratis.'],
 ['ricorda', ['La tabella completa, scritta senza guardare.', 'La dimostrazione per sen x.', 'La dimostrazione per arctg x.', 'Quali funzioni sono uguali alla loro derivata.', 'x^α e a^x: le due regole a confronto.']],
 ['prova', [['(√x)′?', '1/(2√x), per x > 0.'], ['(1/x)′?', '−1/x².'], ['Derivata di arcsen x in 0?', '1.']]]
] },

'l33-1': { domanda: 'E se la x sta sia alla base sia all’esponente?', pezzi: [
 ['p', 'Nessuna delle due regole va bene: quella di x^α vuole l’esponente fisso, quella di a^x vuole la base fissa. Ma sai già che cosa fare, è la stessa mossa dei limiti: passa alla <b>forma esponenziale</b>.'],
 ['f', '(f^g)′ = f^g·(g·log f)′', [['f > 0', 'serve perché il logaritmo esista'], ['(g·log f)′', 'g′·log f + g·f′/f, regola del prodotto'], ['f^g', 'torna uguale davanti: è la derivata dell’esponenziale']]],
 ['p', 'Meglio non imparare la formula a memoria: rifai ogni volta f^g = e^{g·log f} e deriva la composta.'],
 ['passi', 'x^x, per x > 0', [['x^x = e^{x·log x}', 'forma esponenziale'], ['(x·log x)′ = log x + x·(1/x) = log x + 1', 'prodotto'], ['(x^x)′ = x^x·(1 + log x)', 'esterna per interna']]],
 ['tab', ['funzione della lezione', 'derivata'], [['x^{1/x}', 'x^{1/x}·(1 − log x)/x²'], ['(1 + sen x)^x', '(1 + sen x)^x·(log(1 + sen x) + x·cos x/(1 + sen x))'], ['(1 − 1/x)^x', '(1 − 1/x)^x·(log(1 − 1/x) + 1/(x − 1))']]],
 ['fig', figPot(), 'La derivata di x^x si annulla dove log x = −1, cioè in 1/e. Quella di x^{1/x} dove log x = 1, cioè in e.'],
 ['p', 'Nel terzo caso il pezzo finale viene da x·(1/x²)/(1 − 1/x) = (1/x)/((x − 1)/x) = 1/(x − 1).'],
 ['h', 'Composte: chi sta fuori e chi sta dentro'],
 ['p', 'sen(x + x²) → cos(x + x²)·(1 + 2x). cos(sen²x) ha tre strati: fuori il coseno, poi il quadrato, poi il seno. La derivata è −sen(sen²x)·2·sen x·cos x. Si parte da fuori e si moltiplica uno strato alla volta.'],
 ['es', 'base e esponente (costruito)', 'Deriva (x² + 1)^{x} e calcola la derivata in x = 1.', ['= e^{x·log(x² + 1)}.', '(x·log(x² + 1))′ = log(x² + 1) + 2x²/(x² + 1).', 'In 1: base 2, esponente 1, parentesi log 2 + 1.'], '2(1 + log 2), circa 3,386.'],
 ['err', 'Scrivere (x^x)′ = x·x^{x−1}, cioè x^x. È quello che esce trattando l’esponente come un numero. Controllo in x = 1: la derivata vera è 1, e lì i due conti danno lo stesso. In x = 2 no: quella vera è 4(1 + log 2), circa 6,77, contro 4.'],
 ['idea', 'Un controllo numerico salva i punti: calcola (f(x + 0,001) − f(x))/0,001 con la calcolatrice e confronta con la tua formula. Se le prime cifre non tornano, c’è un errore.'],
 ['ricorda', ['La forma esponenziale.', 'La derivata di x^x, rifatta.', 'Perché serve f > 0.', 'La derivata di cos(sen²x), uno strato alla volta.', 'Il controllo numerico.']],
 ['prova', [['(x^{sen x})′ per x > 0?', 'x^{sen x}·(cos x·log x + sen x/x).'], ['(e^{sen x})′?', 'e^{sen x}·cos x.'], ['(x^e)′ per x > 0?', 'e·x^{e−1}: qui l’esponente è un numero.']]]
] },

'l33-2': { domanda: 'Quanto fa la derivata di log(x^{10}) se x è negativo?', pezzi: [
 ['p', 'Fa 10/x, la stessa di x positivo. La trappola è pensare che, siccome compare |x|, debba comparire |x| anche nella derivata. Non è così, e si vede anche dal grafico.'],
 ['passi', 'log(x^{10}) con x ≠ 0', [['x^{10} > 0 per ogni x ≠ 0', 'il logaritmo esiste anche per x < 0'], ['log(x^{10}) = 10·log|x|', 'non 10·log x: per x < 0 non avrebbe senso'], ['per x < 0: 10·log(−x)', 'perché |x| = −x'], ['derivata: 10·(1/(−x))·(−1) = 10/x', 'composta: il −1 è la derivata di −x']]],
 ['p', 'Si può anche fare diretto, senza valori assoluti: (1/x^{10})·10·x⁹ = 10/x. Stesso risultato, nessun caso da distinguere.'],
 ['f', '(log|x|)′ = 1/x &nbsp; per ogni x ≠ 0', [['attenzione', '1/x, non 1/|x|']]],
 ['fig', figLog(), 'Per x < 0 il grafico di log|x| scende: la derivata deve essere negativa. 1/|x| sarebbe positiva.'],
 ['h', 'La derivata scambia pari e dispari'],
 ['p', 'log|x| è pari e la sua derivata 1/x è dispari. Vale sempre: riflettendo il grafico nell’asse y, una salita diventa una discesa.'],
 ['tab', ['se f è', 'allora f′ è', 'perché'], [['pari: f(−x) = f(x)', 'dispari', 'derivo: −f′(−x) = f′(x)'], ['dispari: f(−x) = −f(x)', 'pari', 'derivo: −f′(−x) = −f′(x)']]],
 ['p', 'Conseguenza: se f è pari e derivabile in 0, allora f′(0) = 0. Infatti f′(0) = −f′(0). Il |x| è pari, ma in 0 non è derivabile e quindi non contraddice niente.'],
 ['es', 'dominio e derivata (costruito)', 'Deriva log|x² − 1| e dì dove vale.', ['Dominio: x ≠ ±1.', 'Per la composta con log|·|: (1/(x² − 1))·2x.'], '2x/(x² − 1) per ogni x ≠ ±1. La funzione è pari, la derivata è dispari: torna.'],
 ['err', 'Semplificare log(x²) in 2·log x senza pensarci. Se il problema permette x < 0 hai buttato via metà del dominio. La versione giusta è 2·log|x|.'],
 ['idea', 'La parità è un controllo gratis. Se f è pari e la derivata che hai trovato non cambia segno scambiando x con −x, hai sbagliato un conto.'],
 ['ricorda', ['log(x^{10}) con x < 0, tutti i passaggi.', 'La derivata di log|x| e il segno.', 'Pari e dispari: che cosa succede derivando.', 'Perché f′(0) = 0 se f è pari e derivabile in 0.', 'log(x²) = 2·log|x|.']],
 ['prova', [['(log|cos x|)′?', '−tg x, dove cos x ≠ 0.'], ['x²·cos x è pari: la derivata?', 'Dispari: 2x·cos x − x²·sen x.'], ['Derivata di log|x| in −4?', '−1/4.']]]
] },

'l34-1': { domanda: 'Che cosa si ottiene derivando più volte?', pezzi: [
 ['p', 'La derivata f′ è una funzione, quindi puoi chiederti quanto è pendente <b>lei</b>. Se f è la posizione, f′ è la velocità e f″ l’accelerazione. Derivando ancora ottieni f‴, e così via, finché le derivate esistono.'],
 ['tab', ['ordine', 'scritture', 'nota'], [['1', 'f′, &nbsp; df/dx', ''], ['2', 'f″, &nbsp; d²f/dx²', 'derivata di f′'], ['k', 'f^{(k)}, &nbsp; d^k f/dx^k', 'le parentesi tonde servono']]],
 ['p', 'Le parentesi in f^{(k)} distinguono la derivata k-esima dalla potenza f^k. Attento: la stessa scrittura a volte indica f composta con sé stessa k volte. Lo capisci dal contesto, e se non è chiaro si scrive.'],
 ['fig', figSucc(), 'f = x³ − 3x, f′ = 3x² − 3, f″ = 6x. Dove f ha la tangente orizzontale, in ±1, f′ taglia l’asse.'],
 ['h', 'Tre comportamenti da riconoscere'],
 ['tab', ['f', 'derivate successive'], [['x³', '3x², 6x, 6, 0, 0, …'], ['e^{2x}', '2e^{2x}, 4e^{2x}, 8e^{2x}, …: f^{(k)} = 2^k·e^{2x}'], ['sen x', 'cos x, −sen x, −cos x, sen x, e ricomincia ogni 4']]],
 ['p', 'Un polinomio di grado n ha la derivata di ordine n costante (vale n! per il coefficiente di x^n) e quelle dopo nulle. Seno e coseno girano in tondo. L’esponenziale resta sé stesso, con un fattore davanti.'],
 ['h', 'Non è detto che esistano tutte'],
 ['p', 'f(x) = x·|x| è derivabile ovunque, con f′(x) = 2|x|. Ma 2|x| in 0 ha uno spigolo: f″(0) non esiste. Avere la derivata prima non garantisce la seconda.'],
 ['es', 'derivata di ordine alto (costruito)', 'Quanto vale la derivata di ordine 50 di sen x? E quella di 1/x di ordine 3?', ['50 = 4·12 + 2: sono due passi dopo un giro intero, quindi −sen x.', '1/x = x^{−1}: −x^{−2}, poi 2x^{−3}, poi −6x^{−4}.'], '−sen x e −6/x⁴.'],
 ['err', 'Scrivere (f·g)″ = f″·g + f·g″. Derivando due volte il prodotto si ottiene f″g + <b>2f′g′</b> + fg″. Il termine in mezzo è come il doppio prodotto del quadrato.'],
 ['idea', 'Prima di derivare la seconda volta <b>semplifica</b> la prima. Una f′ raccolta bene dimezza i conti, e nello studio di funzione ti serve comunque raccolta per il segno.'],
 ['ricorda', ['Le tre scritture.', 'A che cosa servono le parentesi in f^{(k)}.', 'Le derivate successive di sen x.', 'Che cosa succede a un polinomio.', 'Il controesempio x·|x|.']],
 ['prova', [['f″ di x·e^x?', '(x + 2)·e^x.'], ['f″ di log x?', '−1/x².'], ['Derivata quarta di x⁴ + x³?', '24.']]]
] },

'l34-2': { domanda: 'Quando posso davvero sostituire f/g con f′/g′?', pezzi: [
 ['p', 'L’idea è semplice: se f e g partono tutte e due da 0, vicino al punto quello che conta è quanto in fretta crescono. Il rapporto dei valori diventa il rapporto delle velocità. Ma «partono tutte e due da 0» è un’ipotesi, e se manca il teorema dà numeri a caso.'],
 ['tab', ['ipotesi', 'che cosa controllare'], [['forma indeterminata', '0/0 oppure ∞/∞'], ['f, g derivabili', 'vicino a x₀; in x₀ non serve'], ['g′ ≠ 0', 'vicino a x₀, x₀ escluso'], ['f′/g′ ha limite', 'un numero, oppure +∞ o −∞']]],
 ['f', 'allora &nbsp; f/g ha lo stesso limite di f′/g′', [['x₀', 'un numero, anche da un lato solo, oppure ±∞'], ['f′/g′', 'due derivate separate, <b>non</b> la derivata del quoziente']]],
 ['h', 'Due avvertimenti della lezione'],
 ['p', '<b>Non è una forma indeterminata.</b> (cos x)/x per x → 0: sopra va a 1, sotto a 0. Il limite non esiste (+∞ da destra, −∞ da sinistra). Derivando sopra e sotto avresti −sen x → 0: falso.'],
 ['p', '<b>f′/g′ non ha limite.</b> (x + cos x)/x per x → +∞ è ∞/∞. Le derivate danno 1 − sen x, che oscilla. Non puoi concludere «il limite non esiste»: il teorema non dice niente. A mano: 1 + (cos x)/x → 1.'],
 ['fig', figHop(), 'Il rapporto delle derivate non si ferma mai, quello delle funzioni sì.'],
 ['h', 'Reiterare e trasformare'],
 ['p', 'Se f′/g′ è ancora 0/0 o ∞/∞ puoi riapplicarlo, ricontrollando le ipotesi ogni volta. E una forma 0·∞ si riscrive prima come quoziente.'],
 ['passi', 'x·(π/2 − arctg x) per x → +∞', [['∞·0: = (π/2 − arctg x)/(1/x)', 'adesso è 0/0'], ['derivate: (−1/(1 + x²))/(−1/x²) = x²/(1 + x²)', 'separate, sopra e sotto'], ['→ 1', 'il limite delle derivate esiste: vale il teorema']]],
 ['slide', 'La lezione 34 offre una seconda strada: «arctg x + arctg(1/x) = π/2 <b>per ogni x</b>». Vale solo per <b>x > 0</b>. Per x < 0 la somma fa −π/2: con x = −1 è −π/4 − π/4. Nell’esempio x → +∞, quindi l’uso è corretto e il risultato resta 1. Con x → −∞ no.'],
 ['es', 'due volte (costruito)', 'x²/(e^x − 1 − x) per x → 0.', ['0/0. Derivate: 2x/(e^x − 1), ancora 0/0.', 'Derivate: 2/e^x → 2.'], '2. Il primo passo è giustificato solo dopo, quando l’ultimo limite esiste.'],
 ['err', 'Usarlo dove uno sviluppo basta. sen(x² + x^{100})/(x² + x^{200}) con De L’Hôpital dà derivate mostruose. Con gli o piccoli: (x² + o(x²))/(x² + o(x²)) → 1, una riga.'],
 ['idea', 'Non usarlo per «dimostrare» che (sen x)/x → 1. La derivata di sen x l’hai trovata usando quel limite: gireresti in tondo.'],
 ['ricorda', ['Le quattro ipotesi.', 'L’esempio (cos x)/x.', 'L’esempio (x + cos x)/x.', 'Come si tratta 0·∞.', 'Dove vale arctg x + arctg(1/x) = π/2.']],
 ['prova', [['(π/2 − arccos x)/x per x → 0?', '1: derivate 1/√(1 − x²).'], ['(log x)/x per x → +∞?', '(1/x)/1 → 0.'], ['(x² + 1)/(x + 1) per x → 0: si può usare?', 'No, non è indeterminata. Il limite è 1.']]]
] },

'l34-3': { domanda: 'Perché due metodi che sembrano ragionevoli danno un risultato sbagliato?', pezzi: [
 ['p', 'Il limite è <b>(x(e^x − cos x − x) + x³)/x³ per x → 0</b>. La lezione lo fa in quattro modi e ottiene tre numeri diversi. È l’esercizio che spiega meglio di tutti perché il corso insiste sull’o piccolo.'],
 ['tab', ['metodo', 'risultato', 'giudizio'], [['1. limiti a pezzi, uno per volta', '1', 'sbagliato'], ['2. sostituire equivalenti', '3/2', 'sbagliato'], ['3. De L’Hôpital, tre volte', '2', 'giusto'], ['4. sviluppi base', 'o(x)/x²', 'onesto: dice «non basto»']]],
 ['fig', figMet(), 'Il grafico toglie ogni dubbio: vicino a 0 la funzione va a 2.'],
 ['passi', 'metodo 1: dove si rompe', [['(e^x − cos x)/x → 1', 'vero: 1 meno 0'], ['quindi scrivo e^x − cos x come x', '<b>qui</b>: ho fatto metà limite e lasciato x nell’altra metà'], ['x(x − x) + x³ = x³, diviso x³ fa 1', 'l’errore buttato via era dell’ordine di x², e contava']]],
 ['passi', 'metodo 2: dove si rompe', [['e^x − cos x − x = (e^x − 1) + (1 − cos x) − x', 'vero'], ['e^x − 1 diventa x, 1 − cos x diventa x²/2', 'gli equivalenti dentro una <b>somma</b>'], ['x·(x²/2) + x³ = 3x³/2', 'viene 3/2: manca l’x²/2 nascosto in e^x − 1']]],
 ['p', 'Il metodo 4 parte uguale, ma scrive e^x = 1 + x + <b>o(x)</b>. Così e^x − cos x − x = o(x), e il limite diventa 1 + o(x)/x². Ti fermi: non si sa. L’o piccolo non ti dà il risultato, però <b>non ti lascia mentire</b>.'],
 ['passi', 'metodo 3: De L’Hôpital', [['semplifico: 1 + (e^x − cos x − x)/x²', 'divido per x³ i due pezzi'], ['(e^x + sen x − 1)/(2x)', 'era 0/0; ancora 0/0'], ['(e^x + cos x)/2 → 1', 'il limite esiste'], ['totale 1 + 1 = 2', '']]],
 ['p', 'Semplificando prima ne bastano due. Senza semplificare servono le tre applicazioni della lezione.'],
 ['int', 'Con uno sviluppo più lungo la strada degli o piccoli funziona e resta la più corta: e^x = 1 + x + x²/2 + o(x²), cos x = 1 − x²/2 + o(x²). Quindi e^x − cos x − x = x² + o(x²) e il limite è 1 + 1 = 2. È Taylor, che arriva più avanti nel corso.'],
 ['es', 'stesso tranello (costruito)', '(e^x − 1 − x)/x² per x → 0: che cosa dicono i quattro metodi?', ['A pezzi o con e^x − 1 ~ x: 0/x² = 0. Sbagliato.', 'Sviluppo base: o(x)/x². Non basta.', 'De L’Hôpital: (e^x − 1)/(2x) → 1/2.'], '1/2.'],
 ['err', 'Passare al limite in un pezzo e lasciare la x negli altri. <b>Il limite si fa tutto insieme, alla fine.</b> Sostituire va bene solo se è un’uguaglianza, e con l’o piccolo lo è.'],
 ['idea', 'Il segnale d’allarme è una <b>cancellazione</b>: x − x, 1 − 1. Quando i termini che comandano si cancellano, decide quello che avevi buttato via. Lì serve più precisione.'],
 ['ricorda', ['I quattro metodi e i loro esiti.', 'Il passaggio falso nel metodo 1.', 'Il passaggio falso nel metodo 2.', 'Che cosa significa o(x)/x².', 'Il segnale d’allarme.']],
 ['prova', [['(sen x − x)/x²: con gli equivalenti viene 0. È dimostrato?', 'No. Il limite è 0, ma va mostrato, per esempio con De L’Hôpital: (cos x − 1)/(2x) → 0.'], ['In un prodotto x·sen x/x² posso mettere x al posto di sen x?', 'Sì: è x²/x²·(sen x)/x, un prodotto, e nessuno si cancella.'], ['Se il limite è 0/0 e gli sviluppi danno o(x)/x, quanto fa?', '0.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
