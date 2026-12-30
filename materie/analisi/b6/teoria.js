/* Teoria del Blocco 6 di Analisi, prima parte · lezioni 35-37 della prof.ssa Ghisi (polinomio di Taylor in 0, limiti, composizione).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b6_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function figCos() { return D.piano({ w: 330, h: 220, alt: 'Coseno e i suoi polinomi di grado 2 e 4: più il grado sale, più a lungo restano appoggiati.', x: [-4.3, 4.6], y: [-2.3, 2.5], nx: 'x', ny: '', curve: [{ f: M.cos, da: -4.1, a: 4.1, c: C.p, w: 3 }, { f: function (x) { return 1 - x * x / 2; }, da: -2.5, a: 2.5, c: C.d, w: 2 }, { f: function (x) { return 1 - x * x / 2 + x * x * x * x / 24; }, da: -3.75, a: 3.75, c: C.ok, w: 2 }], testi: [[0.3, 1.5, 'cos x', { c: C.p, b: 1 }], [2.6, -1.9, 'grado 2', { c: C.d, b: 1 }], [-3.1, 1.8, 'grado 4', { c: C.ok, b: 1 }]] }); }
function figExp() { return D.piano({ w: 330, h: 220, alt: 'Esponenziale con i polinomi di Taylor di grado 1, 2 e 3.', x: [-2.6, 2.3], y: [-1.6, 6], nx: 'x', ny: '', curve: [{ f: M.exp, da: -2.4, a: 1.72, c: C.p, w: 3 }, { f: function (x) { return 1 + x; }, da: -2.3, a: 2.1, c: C.d, w: 2 }, { f: function (x) { return 1 + x + x * x / 2; }, da: -2.4, a: 2, c: C.s, w: 2 }, { f: function (x) { return 1 + x + x * x / 2 + x * x * x / 6; }, da: -2.4, a: 1.8, c: C.ok, w: 2 }], testi: [[0.75, 5, 'e^x', { c: C.p, b: 1 }], [1.45, 1.5, 'grado 1', { c: C.d, b: 1 }], [-2.4, 2.4, 'grado 2', { c: C.s, b: 1 }], [-1.6, -1.2, 'grado 3', { c: C.ok, b: 1 }]] }); }
function figGrad() {
 var h = '', v = [['x', '1', C.ok], ['x²', '0', C.mu], ['x³', '−1/6', C.ok], ['x⁴', '0', C.mu], ['x⁵', '1/120', C.d]];
 v.forEach(function (q, i) { var x = 8 + i * 64; h += '<rect x="' + x + '" y="30" width="58" height="62" rx="10" fill="none" stroke="' + q[2] + '" stroke-width="2"/>' + s(x + 29, 54, q[0], { a: 'middle', b: 1 }) + s(x + 29, 80, q[1], { a: 'middle', c: q[2], b: 1 }); });
 h += L(8, 108, 258, 108, C.ok, 3) + s(133, 130, 'tutto giusto: resto o(x⁴)', { a: 'middle', c: C.ok, b: 1 }) + s(286, 20, 'il primo perso', { a: 'middle', c: C.d, g: 13 });
 return T.svg(338, 142, 'Coefficienti del seno: 1, 0, meno un sesto, 0, poi un centoventesimo. Fermandosi a x al cubo si è precisi fino all’ordine 4.', h);
}
function figSei() { var f = function (x) { return (M.pow(M.sin(x), 2) - M.pow(M.log(1 + x), 2)) / (M.sin(x) - M.atan(x)); }; return D.piano({ w: 330, h: 200, alt: 'La funzione del limite passa vicino a 6 quando x tende a zero.', x: [-0.65, 1.1], y: [-1.6, 13], nx: 'x', ny: '', seg: [[-0.55, 6, 1, 6, C.mu, 1]], curve: [{ f: f, da: -0.5, a: -0.03, c: C.p }, { f: f, da: 0.03, a: 1, c: C.p }], punti: [[0, 6, C.p, 1, 5]], testi: [[0.04, 6.7, '6', {}], [0.15, 8.6, 'per x → 0 fa 6', { c: C.ok, b: 1 }]] }); }
function figPar() { var f = function (a) { return function (x) { return (M.exp(x) + M.pow(M.cos(x), 2) - 2 - a * x) / x / x; }; }; return D.piano({ w: 330, h: 220, alt: 'Con a uguale a 1 la funzione va a meno un mezzo, con a più piccolo si divide fra più e meno infinito.', x: [-1.1, 1.3], y: [-4.6, 4.2], nx: 'x', ny: '', curve: [{ f: f(1), da: -1, a: -0.01, c: C.ok }, { f: f(1), da: 0.01, a: 1.15, c: C.ok }, { f: f(0.7), da: 0.07, a: 1.15, c: C.d }, { f: f(0.7), da: -1, a: -0.08, c: C.d }], punti: [[0, -0.5, C.ok, 1, 5]], testi: [[0.35, -1.1, 'a = 1: va a −1/2', { c: C.ok, b: 1 }], [0.2, 2.4, 'a = 0,7: va a ±∞', { c: C.d, b: 1 }]] }); }
function figPari() { return D.piano({ w: 330, h: 210, alt: 'Seno quadro è simmetrico; il polinomio con il termine in x al cubo non lo è.', x: [-1.25, 1.35], y: [-0.5, 1.9], nx: 'x', ny: '', curve: [{ f: function (x) { return M.pow(M.sin(x), 2); }, da: -1.2, a: 1.2, c: C.p, w: 3 }, { f: function (x) { return x * x + 2 * x * x * x; }, da: -0.8, a: 0.74, c: C.d, w: 2 }], testi: [[0.82, 0.35, 'sen²x', { c: C.p, b: 1 }], [-1.18, 1.4, 'x² + 2x³ non è pari', { c: C.d, b: 1, a: 'start' }]] }); }
function figComp() { return D.piano({ w: 330, h: 220, alt: 'Seno di x più x al cubo confrontato con x più x al cubo e con lo sviluppo giusto.', x: [-0.12, 1.15], y: [-0.2, 1.75], nx: 'x', ny: '', tx: [[1, '1']], curve: [{ f: function (x) { return M.sin(x + x * x * x); }, da: 0, a: 1.1, c: C.p, w: 3 }, { f: function (x) { return x + x * x * x; }, da: 0, a: 0.88, c: C.d, w: 2 }, { f: function (x) { return x + 5 * x * x * x / 6; }, da: 0, a: 0.92, c: C.ok, w: 2 }], testi: [[0.32, 1.35, 'x + x³', { c: C.d, b: 1 }], [0.895, 1.3, 'x + 5x³/6', { c: C.ok, b: 1 }], [0.72, 0.6, 'sen(x + x³)', { c: C.p, b: 1 }]] }); }
function figSC() { var a = M.sin(1), b = M.cos(1); return D.piano({ w: 330, h: 210, alt: 'Seno di coseno di x: parte da sen 1, non da 1. Lo sviluppo sbagliato parte dall’altezza sbagliata.', x: [-1.6, 1.8], y: [-0.25, 1.35], nx: 'x', ny: '', curve: [{ f: function (x) { return M.sin(M.cos(x)); }, da: -1.5, a: 1.5, c: C.p, w: 3 }, { f: function (x) { return a - b * x * x / 2; }, da: -1.5, a: 1.5, c: C.ok, w: 2 }, { f: function (x) { return 1 - x * x / 2; }, da: -1.35, a: 1.35, c: C.d, w: 2 }], punti: [[0, a, C.ok, 0, 4], [0, 1, C.d, 0, 4]], testi: [[0.12, 1.12, 'sbagliato: parte da 1', { c: C.d, b: 1 }], [0.07, 0.15, 'giusto: da sen 1', { c: C.ok, b: 1 }]] }); }
function figTg() { return D.piano({ w: 330, h: 220, alt: 'Tangente con la retta x e con x più x al cubo terzi.', x: [-0.15, 1.5], y: [-0.4, 3.2], nx: 'x', ny: '', curve: [{ f: M.tan, da: 0, a: 1.25, c: C.p, w: 3 }, { f: function (x) { return x; }, da: 0, a: 1.4, c: C.d, w: 2 }, { f: function (x) { return x + x * x * x / 3; }, da: 0, a: 1.4, c: C.ok, w: 2 }], testi: [[0.88, 2.5, 'tg x', { c: C.p, b: 1 }], [1.1, 0.75, 'x', { c: C.d, b: 1 }], [0.45, 1.75, 'x + x³/3', { c: C.ok, b: 1 }]] }); }

SITO.teoria('analisi', 'b6', {
'l35': { filo: 'Con gli sviluppi base ti fermavi al primo termine. <b>Taylor</b> è la stessa idea portata avanti: un polinomio sempre più lungo che imita la funzione vicino a 0. Le funzioni complicate diventano polinomi, e con i polinomi i conti li sai fare.' },
'l36': { filo: 'Qui si usa Taylor per i limiti. Il lavoro vero non è il conto ma decidere <b>a che ordine fermarsi</b>. Si guarda il denominatore, poi si sviluppa il resto con quella precisione.' },
'l37': { filo: 'Non serve derivare tre volte sen(x + x³). Si prende lo sviluppo del seno e ci si mette dentro x + x³. Funziona sempre, a patto che il pezzo di dentro vada <b>a 0</b>.' },

'l35-1': { domanda: 'Come si costruisce il polinomio che imita meglio una funzione vicino a 0?', pezzi: [
 ['p', 'Vuoi un sosia della funzione, ma polinomio. Prima richiesta: stessa altezza in 0. Seconda: stessa pendenza. Terza: stessa curvatura, cioè stessa derivata seconda. E così via. Più richieste fai, più a lungo il sosia resta appoggiato alla funzione.'],
 ['f', 'f(x) = P_n(x) + o(x^n), &nbsp; P_n(x) = f(0) + f′(0)x + f″(0)·x²/2! + … + f^{(n)}(0)·x^n/n!', [['P_n', 'polinomio di Taylor di grado al più n, con centro 0'], ['o(x^n)', 'l’errore: trascurabile rispetto all’ultimo termine scritto'], ['ipotesi', 'f derivabile almeno n volte vicino a 0']]],
 ['fig', figCos(), 'Il grado 2 si stacca presto, il grado 4 resiste di più. Lontano da 0 nessuno dei due vale qualcosa.'],
 ['p', 'Perché i fattoriali? Se derivi x³ tre volte ottieni 6 = 3!. Dividendo per 3! la derivata terza del polinomio in 0 è esattamente f‴(0), senza fattori in più.'],
 ['h', 'È unico, ed è una gran comodità'],
 ['p', 'Di polinomi di grado ≤ n con errore o(x^n) ce n’è <b>uno solo</b>. Quindi non importa come lo trovi: derivando, sostituendo, moltiplicando. Se la precisione è quella giusta, è lui.'],
 ['passi', 'perché è unico', [['P e Q tutti e due buoni: P − Q = o(x^n)', 'differenza di o piccoli'], ['se P − Q non fosse zero avrebbe un primo termine c·x^k, k ≤ n, c ≠ 0', 'polinomio di grado ≤ n'], ['(P − Q)/x^k → c', 'gli altri termini hanno grado più alto'], ['ma o(x^n)/x^k → 0, quindi c = 0', 'assurdo: P = Q']]],
 ['h', 'Leggere le derivate al contrario'],
 ['p', 'sen²x = (x + o(x))² = x² + o(x²). Senza derivare sai che questo è il polinomio di grado 2, quindi f(0) = 0, f′(0) = 0 e f″(0)/2 = 1. Cioè <b>f″(0) = 2</b>.'],
 ['es', 'derivata alta senza derivare (costruito)', 'f(x) = x³·e^x. Quanto vale f^{(5)}(0)?', ['x³(1 + x + x²/2 + o(x²)) = x³ + x⁴ + x⁵/2 + o(x⁵).', 'Il coefficiente di x⁵ è f^{(5)}(0)/5! = 1/2.'], 'f^{(5)}(0) = 60. Derivare cinque volte il prodotto sarebbe stato molto più lungo.'],
 ['err', 'Confondere il <b>coefficiente</b> con la <b>derivata</b>. Se nello sviluppo c’è 5x², allora f″(0) = 10, non 5. Fra i due c’è sempre il fattoriale.'],
 ['idea', 'La simbologia della lezione scrive P_n «di grado n», ma il grado può essere più basso: per il seno P₄ è x − x³/6, di grado 3. Per questo qui c’è «al più n».'],
 ['ricorda', ['La formula con le derivate e i fattoriali.', 'L’ipotesi.', 'Che cosa dice l’unicità e a che cosa serve.', 'Come si legge f″(0) dallo sviluppo.', 'Perché ci sono i fattoriali.']],
 ['prova', [['f(x) = 1 − 4x + 3x² + o(x²): f″(0)?', '6.'], ['Polinomio di Taylor di ordine 5 di x² + 1?', 'Sé stesso.'], ['f(0) = 2, f′(0) = 0, f″(0) = −6: P₂?', '2 − 3x².']]]
] },

'l35-2': { domanda: 'Quali sviluppi devo sapere, e come faccio a non confonderli?', pezzi: [
 ['p', 'Sono sei. Non impararli come sei formule separate: hanno due caratteristiche da controllare, <b>quali potenze</b> compaiono e <b>che cosa c’è sotto</b> (fattoriali o numeri semplici).'],
 ['tab', ['per x → 0', 'potenze', 'sotto'], [['e^x = 1 + x + x²/2! + x³/3! + x⁴/4! + …', 'tutte', 'fattoriali'], ['sen x = x − x³/3! + x⁵/5! − …', 'dispari, segni alterni', 'fattoriali'], ['cos x = 1 − x²/2! + x⁴/4! − …', 'pari, segni alterni', 'fattoriali'], ['log(1 + x) = x − x²/2 + x³/3 − x⁴/4 + …', 'tutte da 1, segni alterni', 'numeri'], ['arctg x = x − x³/3 + x⁵/5 − …', 'dispari, segni alterni', 'numeri'], ['(1 + x)^α = 1 + αx + α(α − 1)x²/2! + …', 'tutte', 'fattoriali, ma sopra c’è α']]],
 ['p', 'Seno e coseno insieme sono «e^x spezzato in dispari e pari, con i segni alternati». Logaritmo e arcotangente vengono da 1/(1 + x) e 1/(1 + x²), per questo niente fattoriali.'],
 ['fig', figExp(), 'e^x e i suoi primi tre polinomi. Ognuno è il precedente più un termine.'],
 ['h', 'Da dove vengono'],
 ['passi', 'e^x e sen x', [['tutte le derivate di e^x sono e^x, in 0 valgono 1', 'coefficienti 1/k!'], ['derivate di sen x: sen, cos, −sen, −cos, poi da capo', 'giro di quattro'], ['in 0: 0, 1, 0, −1, 0, 1, …', 'restano solo le potenze dispari']]],
 ['passi', 'log(1 + x)', [['f′ = 1/(1 + x), f″ = −1/(1 + x)², f‴ = 2/(1 + x)³', 'derivo'], ['f^{(k)} = (−1)^{k−1}·(k − 1)!/(1 + x)^k', 'per induzione: derivando esce un fattore −k'], ['f^{(k)}(0)/k! = (−1)^{k−1}/k', '(k − 1)!/k! = 1/k: il fattoriale si semplifica']]],
 ['h', 'La potenza'],
 ['f', 'coefficiente di x^k in (1 + x)^α: &nbsp; α(α − 1)…(α − k + 1)/k!', [['α', 'qualunque numero reale'], ['α naturale', 'è il binomio di Newton: da un certo punto in poi i coefficienti sono 0']]],
 ['p', 'Due casi da avere pronti: 1/(1 + x) = 1 − x + x² − x³ + …, e √(1 + x) = 1 + x/2 − x²/8 + x³/16 − ….'],
 ['es', 'coefficienti di una potenza (costruito)', 'Sviluppa ∛(1 + x) all’ordine 2.', ['α = 1/3.', 'α(α − 1)/2 = (1/3)(−2/3)/2 = −1/9.'], '1 + x/3 − x²/9 + o(x²). Con x = 0,1: 1,03222; il valore vero è 1,03228.'],
 ['err', 'Mettere i fattoriali nel logaritmo o nell’arcotangente. arctg x = x − x³/<b>3</b>, sen x = x − x³/<b>6</b>. Se li scambi, un limite che fa 6 diventa 0/0 senza motivo.'],
 ['idea', 'Per ricordare: l’esponenziale e i suoi parenti (sen, cos) hanno derivate che restano dello stesso tipo, quindi il fattoriale sotto resta. Nel logaritmo le derivate producono un fattoriale sopra che cancella quello sotto.'],
 ['ricorda', ['Le sei righe della tabella.', 'Perché nel seno ci sono solo potenze dispari.', 'La derivata k-esima di log(1 + x).', 'Il coefficiente generale di (1 + x)^α.', '√(1 + x) fino all’ordine 2.']],
 ['prova', [['Coefficiente di x⁵ in e^x?', '1/120.'], ['Coefficiente di x⁵ in arctg x?', '1/5.'], ['Coefficiente di x² in (1 + x)^{−2}?', '3: (−2)(−3)/2.']]]
] },

'l35-3': { domanda: 'Che cosa vuol dire che uno sviluppo è «esatto all’ordine n»?', pezzi: [
 ['p', 'Vuol dire che l’errore è o(x^n): hai scritto correttamente <b>tutti</b> i termini fino a x^n, compresi quelli che valgono zero. È una garanzia sulla precisione, come «misurato al millimetro».'],
 ['p', 'E a volte la garanzia è migliore di quanto sembri. Scrivi sen x = x − x³/6. Il termine in x⁴ manca perché è <b>zero</b>, non perché l’hai buttato. Il primo che hai perso davvero è x⁵/120.'],
 ['fig', figGrad(), 'Fermarsi a x³ dà gratis anche l’ordine 4.'],
 ['f', 'sen x = x − x³/6 + <b>o(x⁴)</b>, &nbsp; cos x = 1 − x²/2 + <b>o(x³)</b>, &nbsp; arctg x = x − x³/3 + <b>o(x⁴)</b>', [['un ordine gratis', 'vale per tutte le funzioni solo pari o solo dispari'], ['e^x, log(1 + x)', 'niente gratis: le potenze ci sono tutte']]],
 ['h', 'Quando l’ordine gratis serve: sen³x all’ordine 6'],
 ['tab', ['parto da', 'pezzo peggiore del cubo', 'ordine ottenuto'], [['x + o(x)', '3x²·o(x) = o(x³)', '3'], ['x − x³/6 + o(x³)', '3x²·o(x³) = o(x⁵)', '5'], ['x − x³/6 + o(x⁴)', '3x²·o(x⁴) = o(x⁶)', '6']]],
 ['p', 'Seconda e terza riga usano gli stessi termini: cambia solo l’etichetta dell’errore. Con quella giusta arrivi a 6 senza scrivere niente in più.'],
 ['passi', 'sen³x + 2·log(1 + x) all’ordine 6, della lezione', [['sen³x = (x − x³/6 + o(x⁴))³ = x³ − x⁵/2 + o(x⁶)', '3x²·(−x³/6) = −x⁵/2; il resto è di grado 7 o più'], ['2·log(1 + x) = 2x − x² + 2x³/3 − x⁴/2 + 2x⁵/5 − x⁶/3 + o(x⁶)', 'sei termini, moltiplicati per 2'], ['x³: 2/3 + 1 = 5/3', 'sommo grado per grado'], ['x⁵: 2/5 − 1/2 = −1/10', ''], ['2x − x² + 5x³/3 − x⁴/2 − x⁵/10 − x⁶/3 + o(x⁶)', 'risultato']]],
 ['es', 'fin dove arriva (costruito)', 'x²·cos x = x² − x⁴/2 + o(x^n). Qual è il più grande n vero?', ['Il termine successivo è x²·x⁴/24 = x⁶/24.', 'È o(x⁵) ma non o(x⁶).'], 'n = 5.'],
 ['err', 'Scrivere sen³x = x³ − x⁵/2 + o(x⁶) partendo da sen x = x − x³/6 + o(x³). Il risultato è vero, ma il passaggio non lo dimostra: da lì arrivi solo a o(x⁵). In un compito è un errore di giustificazione.'],
 ['idea', 'Per sapere a che ordine arriva un prodotto: prendi il termine più grande di un fattore e moltiplicalo per l’errore dell’altro. Il peggiore dei prodotti che ottieni è l’errore totale.'],
 ['ricorda', ['La definizione di sviluppo esatto all’ordine n.', 'Perché il seno regala un ordine.', 'Le tre righe di sen³x.', 'Come si trova l’errore di un prodotto.', 'Quali funzioni non regalano niente.']],
 ['prova', [['cos x = 1 − x²/2 + x⁴/24 + o(x^n): n massimo?', '5.'], ['e^x = 1 + x + o(x²)?', 'Falso: manca x²/2.'], ['sen(x) = x + o(x²)?', 'Vero.']]]
] },

'l36-1': { domanda: 'A che ordine devo sviluppare per risolvere un limite?', pezzi: [
 ['p', 'Parti <b>dal denominatore</b>. Sviluppalo finché compare il primo termine che non si cancella. Il suo grado è la precisione che ti serve sopra. Non di più, non di meno.'],
 ['passi', '(sen²x − log²(1 + x))/(sen x − arctg x) per x → 0', [['sotto, ordine 1: x − x + o(x) = o(x)', 'non basta: resta solo un o piccolo'], ['ordine 3: −x³/6 + x³/3 + o(x³) = x³/6 + o(x³)', 'ora si vede chi comanda: x³'], ['sen²x = (x + o(x²))² = x² + o(x³)', 'sopra serve ordine 3'], ['log²(1 + x) = (x − x²/2 + o(x²))² = x² − x³ + o(x³)', 'doppio prodotto: 2·x·(−x²/2)'], ['sopra: x³ + o(x³)', 'gli x² si cancellano'], ['(1 + …)/(1/6 + …) → 6', 'raccolgo x³']]],
 ['fig', figSei(), 'Per x → 0 la funzione va a 6.'],
 ['h', 'Si può risparmiare un ordine'],
 ['p', 'Il limite del blocco scorso: (x(e^x − cos x − x) + x³)/x³. Sotto c’è x³. Ma la parentesi è moltiplicata per x, quindi dentro basta l’ordine <b>2</b>: e^x − cos x − x = x² + o(x²). Per x fa x³ + o(x³). In tutto 2x³ + o(x³), limite 2.'],
 ['p', 'Con gli sviluppi base ti eri fermato a o(x)/x² e non sapevi rispondere. Con un termine in più sono due righe.'],
 ['h', 'Il doppio prodotto che non puoi migliorare'],
 ['p', 'Nel quadrato del logaritmo c’è anche (x²/2)² = x⁴/4. Puoi scrivere x² − x³ + x⁴/4 + o(x⁴)? <b>No.</b> C’è anche 2x·o(x²) = o(x³), che è un errore più grosso di x⁴. Il termine x⁴/4 finisce dentro l’errore. (Infatti il coefficiente vero di x⁴ è 11/12.)'],
 ['es', 'dal denominatore (costruito)', '(e^{x²} − 1 − x²)/(x·(sen x − x)) per x → 0.', ['Sotto: x·(−x³/6 + o(x³)) = −x⁴/6 + o(x⁴). Serve ordine 4.', 'Sopra: con y = x², e^{y} − 1 − y = y²/2 + o(y²) = x⁴/2 + o(x⁴).', '(1/2)/(−1/6).'], '−3.'],
 ['err', 'Partire dal numeratore e fermarsi quando «sembra abbastanza». Sopra può venire x³ + o(x³), ma se sotto comanda x⁴ non hai ancora finito: ti serve anche il termine x⁴ se x³ poi si cancella con altro.'],
 ['idea', 'Se sopra, all’ordine richiesto, tutto si cancella e resta solo o(x³) con sotto x³/6, il limite c’è ed è <b>0</b>. Il guaio nasce solo quando l’o piccolo da solo sta <b>sotto</b>, o quando sopra è troppo grosso.'],
 ['ricorda', ['Da dove si comincia.', 'Che cosa significa «non basta».', 'Il limite che fa 6, rifatto.', 'Quando si può risparmiare un ordine.', 'Perché x⁴/4 non si può tenere.']],
 ['prova', [['(x − sen x)/x³?', '1/6.'], ['Sotto c’è x²·log(1 + x): che ordine sopra?', '3.'], ['(cos x − 1 + x²/2)/x³?', '0: sopra o(x³).']]]
] },

'l36-2': { domanda: 'Con un parametro nel limite, che cosa cambia?', pezzi: [
 ['p', 'Il parametro sta nei coefficienti dello sviluppo. Di solito c’è <b>un solo valore</b> che fa sparire il termine più grosso: lì il limite diventa finito, altrove esplode. Prima però serve sapere quali quozienti con gli o piccoli si possono valutare.'],
 ['tab', ['quoziente, x → 0', 'si può?', 'perché'], [['o(x)/x', 'sì, fa 0', 'è la definizione'], ['o(x³)/x²', 'sì, fa 0', 'x·(o(x³)/x³)'], ['o(x)/x²', 'no', 'può essere x²/x² = 1, oppure esplodere'], ['x/o(x)', 'no', 'in valore assoluto esplode, ma il segno non si sa']]],
 ['p', 'L’ultima riga è precisa: se il denominatore non si annulla, |x/o(x)| → +∞. Ma il segno di o(x) è sconosciuto, e può anche cambiare di continuo. Quindi del limite non puoi dire niente.'],
 ['passi', '(e^x + cos²x − 2 − ax)/(x² + sen^{10}x) al variare di a', [['sotto: x² + o(x²)', 'sen^{10}x = x^{10}(1 + …) è trascurabile'], ['e^x = 1 + x + x²/2 + o(x²)', 'ordine 2, come sotto'], ['cos²x = (1 − x²/2 + o(x²))² = 1 − x² + o(x²)', 'doppio prodotto'], ['sopra: (1 − a)x − x²/2 + o(x²)', 'le costanti si cancellano'], ['a = 1: (−x²/2 + o(x²))/(x² + o(x²)) → −1/2', 'il termine in x è sparito'], ['a ≠ 1: comanda (1 − a)x, il quoziente va come (1 − a)/x', 'limiti diversi dai due lati']]],
 ['fig', figPar(), 'Basta spostare a di poco da 1 e il limite salta all’infinito, con segni opposti dai due lati.'],
 ['tab', ['a', 'x → 0⁺', 'x → 0⁻', 'limite'], [['a < 1', '+∞', '−∞', 'non esiste'], ['a = 1', '−1/2', '−1/2', '−1/2'], ['a > 1', '−∞', '+∞', 'non esiste']]],
 ['es', 'due parametri (costruito)', 'Trova a e b perché (cos x − a − bx²)/x⁴ abbia limite finito per x → 0, e calcolalo.', ['cos x = 1 − x²/2 + x⁴/24 + o(x⁴).', 'Sopra: (1 − a) + (−1/2 − b)x² + x⁴/24 + o(x⁴).', 'Devono sparire il termine costante e quello in x².'], 'a = 1, b = −1/2, limite 1/24.'],
 ['err', 'Trovare a = 1 e dimenticare gli altri casi. «Al variare di a» vuol dire una risposta per <b>ogni</b> a reale, compresi i segni a destra e a sinistra di 0.'],
 ['idea', 'Con il parametro scrivi sempre il numeratore ordinato per grado: (…) + (…)x + (…)x². Le parentesi ti dicono da sole quali valori sono speciali.'],
 ['ricorda', ['I quattro quozienti della tabella.', 'Perché x/o(x) non si valuta.', 'Il numeratore ordinato per grado.', 'La tabella dei tre casi.', 'Perché per a ≠ 1 i due lati hanno segni opposti.']],
 ['prova', [['(sen x − ax)/x³ finito per quale a?', 'a = 1, limite −1/6.'], ['(e^x − 1 − ax)/x per a qualunque?', '1 − a.'], ['o(x²)/x per x → 0?', '0.']]]
] },

'l36-3': { domanda: 'Che cosa posso dire di uno sviluppo solo guardando la parità?', pezzi: [
 ['p', 'Tantissimo. Una funzione pari è simmetrica, quindi il suo sosia deve essere simmetrico: niente potenze dispari. Una funzione dispari non può avere potenze pari. Metà dei coefficienti è zero prima ancora di cominciare.'],
 ['tab', ['f', 'nello sviluppo in 0', 'derivate in 0'], [['pari', 'solo x⁰, x², x⁴, …', 'quelle di ordine dispari sono 0'], ['dispari', 'solo x, x³, x⁵, …', 'quelle di ordine pari sono 0, compreso f(0)']]],
 ['passi', 'perché, per f dispari', [['f(−0) = −f(0), quindi f(0) = 0', 'dispari valutata in 0'], ['f′ è pari, f″ è di nuovo dispari', 'la derivata scambia le parità'], ['f″(0) = 0, f^{(4)}(0) = 0, …', 'ogni funzione dispari vale 0 in 0'], ['i coefficienti delle potenze pari sono 0', 'sono quelle derivate divise per k!']]],
 ['p', 'Serve che le derivate esistano in 0: è l’ipotesi «f regolare» della lezione.'],
 ['h', 'Vero o falso, come li chiede la prof'],
 ['tab', ['affermazione per x → 0', 'esito', 'ragione'], [['sen x = x − x³/6 + o(x²)', 'vera', 'x³ è già in o(x²): equivale a x + o(x²)'], ['sen x = x − x³ + o(x²)', '<b>vera</b>', 'stesso motivo: il coefficiente di x³ qui non conta'], ['sen x = x − x³ + o(x³)', 'falsa', 'all’ordine 3 il coefficiente conta, ed è −1/6'], ['sen²x = x² + 2x³ + o(x³)', 'falsa', 'sen²x è pari, x³ non può esserci']]],
 ['p', 'La seconda è quella che inganna. Guarda <b>l’errore dichiarato</b>: con o(x²) qualunque cosa di grado 3 è già dentro l’errore, giusta o sbagliata che sia.'],
 ['fig', figPari(), 'sen²x è simmetrica. Il termine in x³ rompe la simmetria.'],
 ['es', 'usare la parità (costruito)', 'Quanto vale f^{(7)}(0) per f(x) = cos(x)·e^{x²}? E per f(x) = x·cos x quanto vale f^{(4)}(0)?', ['cos x·e^{x²}: pari per pari, quindi pari. Le derivate di ordine dispari in 0 sono 0.', 'x·cos x: dispari per pari, quindi dispari. Le derivate di ordine pari in 0 sono 0.'], '0 e 0, senza conti.'],
 ['err', 'Rispondere guardando solo i coefficienti. In questi quesiti prima si legge l’ordine dell’errore, poi si buttano i termini che ci stanno già dentro, e solo alla fine si confronta.'],
 ['idea', 'La parità è anche un controllo. Se sviluppi log(cos x), che è pari, e trovi un x³, c’è un errore nei conti. Lo scopri in un secondo.'],
 ['ricorda', ['Pari e dispari: quali potenze mancano.', 'La dimostrazione per f dispari.', 'I quattro vero o falso con la ragione.', 'La parità di un prodotto.', 'Come leggere f″(0) da cos²x = 1 − x² + o(x²).']],
 ['prova', [['cos²x = 1 − x² + o(x²): f″(0)?', '−2.'], ['e^x = 1 + x + 7x² + o(x)?', 'Vera: 7x² è o(x).'], ['tg x = x + x²/2 + o(x²)?', 'Falsa: tg è dispari.']]]
] },

'l37-1': { domanda: 'Come sviluppo una funzione composta senza derivarla?', pezzi: [
 ['p', 'Con le matrioske: prendi lo sviluppo di quella esterna, scritto con y, e al posto di y metti lo sviluppo di quella interna. Siccome Taylor è unico, quello che ottieni è proprio lo sviluppo cercato.'],
 ['passi', 'sen(x²)', [['sen y = y − y³/6 + o(y³), y = x² → 0', 'lecito'], ['= x² − x⁶/6 + o(x⁶)', 'sostituisco'], ['il termine dopo è y⁵/120 = x^{10}/120', 'quindi è esatto fino all’ordine <b>9</b>']]],
 ['h', 'Fin dove sviluppare quella esterna'],
 ['p', 'sen(x + x³) all’ordine 3. Tentazione: sen y = y + o(y²), quindi x + x³ + o(x²). Ma l’errore o(x²) è troppo grosso: si mangia l’x³ che hai scritto. Serve sen y = y − y³/6 + o(y³), perché y³ contiene x³.'],
 ['passi', 'sen(x + x³), quello giusto', [['(x + x³) − (x + x³)³/6 + o(x³)', 'y = x + x³ va come x, quindi o(y³) = o(x³)'], ['(x + x³)³ = x³ + o(x³)', 'gli altri prodotti hanno grado ≥ 5'], ['x + x³ − x³/6 = x + 5x³/6 + o(x³)', 'e l’ordine 4 è gratis: è dispari']]],
 ['fig', figComp(), 'La curva rossa si è dimenticata del cubo del seno.'],
 ['p', 'Regola: se l’interna comincia con x, l’esterna va sviluppata fino <b>allo stesso ordine</b> che vuoi alla fine. Se comincia con x², basta la metà.'],
 ['passi', 'log(1 + sen x) all’ordine 3', [['y = sen x = x − x³/6 + o(x³)', 'interna'], ['log(1 + y) = y − y²/2 + y³/3 + o(y³)', 'esterna, ordine 3'], ['y² = x² + o(x³), y³ = x³ + o(x³)', 'potenze dell’interna'], ['x − x³/6 − x²/2 + x³/3 = x − x²/2 + x³/6 + o(x³)', 'sommo']]],
 ['p', 'Un trucco della lezione per le potenze: (x − x³/6 + o(x³))³ = x³·(1 − x²/6 + o(x²))³ = x³·(1 + o(1)) = x³ + o(x³). Raccogliere x evita lo sviluppo del cubo.'],
 ['es', 'interna che parte da x² (costruito)', 'e^{1 − cos x} all’ordine 4.', ['y = 1 − cos x = x²/2 − x⁴/24 + o(x⁴).', 'y parte da x²: basta e^{y} = 1 + y + y²/2 + o(y²).', 'y² = x⁴/4 + o(x⁴).', '−1/24 + 1/8 = 1/12.'], '1 + x²/2 + x⁴/12 + o(x⁴). La funzione è pari: torna.'],
 ['err', 'Sviluppare bene l’interna e male l’esterna. L’errore finale è il <b>peggiore</b> dei due. Un’interna precisissima dentro sen y = y + o(y) non serve a niente.'],
 ['idea', 'Scrivi le potenze y, y², y³ su tre righe, ognuna già tagliata all’ordine che ti serve. Poi sommi in colonna. Eviti quasi tutti gli errori di segno.'],
 ['ricorda', ['Il metodo con y.', 'sen(x²) e perché arriva all’ordine 9.', 'L’errore tipico in sen(x + x³).', 'La regola su quale ordine serve fuori.', 'Il trucco di raccogliere x.']],
 ['prova', [['e^{x²} all’ordine 4?', '1 + x² + x⁴/2 + o(x⁴).'], ['cos(2x) all’ordine 4?', '1 − 2x² + 2x⁴/3 + o(x⁴).'], ['log(1 + x³) all’ordine 6?', 'x³ − x⁶/2 + o(x⁶).']]]
] },

'l37-2': { domanda: 'Perché sen(cos x) = cos x + o(cos x) è sbagliato?', pezzi: [
 ['p', 'Perché lo sviluppo del seno racconta che cosa succede <b>vicino a 0</b>. Per x → 0, però, cos x va a 1. Stai usando la mappa di Pisa per girare a Firenze: le strade ci sono, ma non sono quelle.'],
 ['passi', 'lo svolgimento sbagliato e la spia', [['sen y = y + o(y), con y = cos x', 'l’errore è qui: y → 1, non a 0'], ['= 1 − x²/2 + o(x²)', 'conto corretto su una base falsa'], ['controllo in 0: la formula dà 1', ''], ['ma sen(cos 0) = sen 1, circa 0,84', '1 ≠ 0,84: lo sviluppo è sbagliato di sicuro']]],
 ['fig', figSC(), 'La versione sbagliata non passa neanche dal punto giusto.'],
 ['f', 'g(f(x)) si sviluppa con lo sviluppo di g in 0 &nbsp; <b>solo se f(0) = 0</b>', [['g(y) = Q_n(y) + o(y^n)', 'vale per y → 0'], ['f(x) = P_n(x) + o(x^n)', 'con P_n(0) = 0'], ['allora', 'g(f(x)) = Q_n(P_n(x)) + o(x^n)']]],
 ['p', 'Il polinomio Q_n(P_n(x)) ha di solito molti termini di grado più alto di n. Si buttano tutti nell’errore.'],
 ['h', 'E se f(0) non è 0?'],
 ['p', 'Tre strade, a seconda della funzione esterna.'],
 ['tab', ['esterna', 'che cosa fai'], [['e^{…}', 'raccogli e^{f(0)}: e^{cos x} = e·e^{cos x − 1}, e ora l’esponente va a 0'], ['log(…)', 'raccogli f(0): log(2 + x) = log 2 + log(1 + x/2)'], ['(…)^α', 'raccogli f(0): √(4 + x) = 2√(1 + x/4)'], ['sen, cos, altre', 'sviluppo della funzione esterna con centro f(0): prossima lezione']]],
 ['es', 'raccogliere (costruito)', 'e^{cos x} all’ordine 2, e log(3 + e^x) all’ordine 1.', ['cos x − 1 = −x²/2 + o(x²), quindi e·(1 − x²/2 + o(x²)).', '3 + e^x = 4 + x + o(x) = 4(1 + x/4 + o(x)).', 'log 4 + x/4 + o(x).'], 'e − e·x²/2 + o(x²), e log 4 + x/4 + o(x). Controllo in 0: e, log 4. Tornano.'],
 ['err', 'Usare log(1 + y) con y = cos x, scrivendo log(1 + cos x) = cos x − …. Con log(cos x) invece si può, ma dopo aver scritto cos x = 1 + (cos x − 1): lì la y è <b>cos x − 1</b>, che va a 0.'],
 ['idea', 'Il controllo in x = 0 costa due secondi e smaschera quasi tutti questi errori: il termine costante dello sviluppo deve essere il valore della funzione in 0.'],
 ['ricorda', ['La condizione f(0) = 0.', 'Perché sen(cos x) la viola.', 'Il controllo in 0.', 'Come si tratta e^{…} con esponente che non va a 0.', 'Come si tratta il logaritmo.']],
 ['prova', [['cos(sen x): si può sostituire?', 'Sì, sen x → 0.'], ['sen(e^x)?', 'No: e^x → 1.'], ['√(9 + x) all’ordine 1?', '3 + x/6 + o(x).']]]
] },

'l37-3': { domanda: 'Come si passa da un quoziente di sviluppi a uno sviluppo vero?', pezzi: [
 ['p', 'tg x = sen x/cos x, e gli sviluppi di sopra e sotto li sai. Ma (x − x³/6 + …)/(1 − x²/2 + …) <b>non è</b> uno sviluppo di Taylor: Taylor è un polinomio, non una frazione. Bisogna far salire il denominatore.'],
 ['f', '1/(1 + y) = 1 − y + y² − y³ + …, &nbsp; y → 0', [['da dove', '(1 + y)^α con α = −1'], ['con il segno opposto', '1/(1 − y) = 1 + y + y² + y³ + …']]],
 ['passi', 'tg x all’ordine 3', [['1/cos x = 1/(1 + y), y = −x²/2 + o(x²)', 'cos x = 1 + (cos x − 1), e y → 0'], ['= 1 − y + o(y) = 1 + x²/2 + o(x²)', 'basta il primo termine: y² è di grado 4'], ['tg x = (x − x³/6 + o(x³))·(1 + x²/2 + o(x²))', 'da quoziente a prodotto'], ['= x + x³/2 − x³/6 + o(x³)', 'moltiplico e butto i gradi più alti'], ['= <b>x + x³/3 + o(x³)</b>', '1/2 − 1/6 = 1/3']]],
 ['fig', figTg(), 'La retta y = x si stacca subito, la cubica tiene molto di più.'],
 ['p', 'Perché per cos x basta l’ordine 2? Perché è moltiplicato per sen x, che comincia da x: x·o(x²) = o(x³). È lo stesso risparmio visto nei limiti.'],
 ['p', 'E siccome tg è dispari, l’errore è in realtà o(x⁴). Da sapere a memoria: compare in moltissimi limiti.'],
 ['h', 'Se il denominatore non comincia da 1'],
 ['p', 'Prima raccogli. Se comincia da un numero c: 1/(c + …) = (1/c)·1/(1 + …). Se comincia da una potenza di x, come x²/(x − x³/6), raccogli x e semplifica.'],
 ['es', 'un quoziente da semplificare (costruito)', 'x²/log(1 + x) all’ordine 2.', ['log(1 + x) = x(1 − x/2 + o(x)).', 'x²/log(1 + x) = x·1/(1 − x/2 + o(x)) = x(1 + x/2 + o(x)).'], 'x + x²/2 + o(x²). Per l’ordine 3 servirebbe un termine in più del logaritmo.'],
 ['err', 'Dividere termine a termine: (x − x³/6)/(1 − x²/2) non è x/1 − (x³/6)/(x²/2). Una frazione non si spezza così. Passa sempre da 1/(1 + y).'],
 ['idea', 'Con 1/(1 + y) il segno di y conta due volte: y = −x²/2 e nella formula c’è −y, quindi +x²/2. Scrivi y per esteso prima di sostituire.'],
 ['ricorda', ['Perché il quoziente non è ancora Taylor.', 'Lo sviluppo di 1/(1 + y).', 'tg x all’ordine 3, tutti i passaggi.', 'Perché basta cos x all’ordine 2.', 'Che cosa fare se sotto non c’è 1.']],
 ['prova', [['1/cos x all’ordine 2?', '1 + x²/2 + o(x²).'], ['1/(1 + x²) all’ordine 4?', '1 − x² + x⁴ + o(x⁴).'], ['1/(2 + x) all’ordine 1?', '1/2 − x/4 + o(x).']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
