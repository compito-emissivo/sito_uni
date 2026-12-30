/* Teoria del Blocco 9 di Analisi, prima parte · lezioni 58-60 della prof.ssa Ghisi (studi di funzione, asintoti, convessità).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b9_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function rett(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2"/>'; }
function F(x) { return x * x * x / (x * x - 1); }
function figLista() { var a = ['1  simmetrie, periodo', '2  dominio e regolarità', '3  segno di f′: monotonia', '4  limiti agli estremi'], b = ['5  segno di f', '6  asintoti', '7  f″ e flessi'], h = rett(6, 8, 172, 150, C.ok) + rett(186, 8, 142, 150, C.p), i; h += s(92, 32, 'sempre', { a: 'middle', b: 1, c: C.ok }) + s(257, 32, 'per il disegno', { a: 'middle', b: 1, c: C.p }); for (i = 0; i < 4; i++) h += s(14, 60 + i * 26, a[i], { g: 13 }); for (i = 0; i < 3; i++) h += s(194, 60 + i * 26, b[i], { g: 13 }); return T.svg(334, 166, 'Quattro passi da fare sempre e tre che servono solo a disegnare meglio.', h); }
function figF() { var r = M.sqrt(3), v = F(r); return G({ h: 250, alt: 'Grafico di x al cubo fratto x al quadrato meno 1: tre pezzi, massimo locale a sinistra e minimo locale a destra.', x: [-4.4, 4.6], y: [-6.2, 6.4], seg: [[-1, -6, -1, 6, C.mu, 1], [1, -6, 1, 6, C.mu, 1], [-4, -4, 4.2, 4.2, C.s, 1]], curve: [{ f: F, da: -4.1, a: -1.115, c: C.p, w: 3 }, { f: F, da: -0.93, a: 0.93, c: C.p, w: 3 }, { f: F, da: 1.115, a: 4.2, c: C.p, w: 3 }], punti: [[r, v, C.ok, 0, 5], [-r, -v, C.d, 0, 5], [0, 0, C.s, 0, 5]], testi: [[1.75, 0.45, 'minimo locale', { c: C.ok, b: 1 }], [-4.3, 0.45, 'massimo locale', { c: C.d, b: 1 }], [3.5, 2.6, 'y = x', { c: C.s, b: 1 }], [1.08, -0.75, '1', {}], [-1.5, -0.75, '−1', {}]] }); }
function figGobbe() { return G({ h: 215, alt: 'La funzione x meno seno di x sale stando fra le rette y uguale x meno 1 e y uguale x più 1.', x: [-1.3, 13.6], y: [-1.6, 14], seg: [[0, 1, 12.6, 13.6, C.mu, 1], [0, 0, 13, 13, C.mu, 1], [1, 0, 13.2, 12.2, C.mu, 1]], tx: [[2 * M.PI, '2π'], [4 * M.PI, '4π']], curve: [{ f: function (x) { return x - M.sin(x); }, da: 0, a: 13, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5], [2 * M.PI, 2 * M.PI, C.s, 0, 5], [4 * M.PI, 4 * M.PI, C.s, 0, 5]], testi: [[1.2, 10.8, 'fra x − 1 e x + 1', { g: 13 }], [7.2, 4.6, 'gialli: f′ = 0', { c: C.s, b: 1 }]] }); }
function figAsin() { return G({ h: 215, alt: 'La funzione e alla 1 su x: esplode a destra di zero, va a zero da sinistra, e lontano si avvicina a 1.', x: [-5, 5.2], y: [-0.7, 5.6], seg: [[-4.8, 1, 5, 1, C.s, 1]], curve: [{ f: function (x) { return x === 0 ? 0 : M.exp(1 / x); }, da: -4.8, a: -0.02, c: C.p, w: 3 }, { f: function (x) { return M.exp(1 / x); }, da: 0.61, a: 4.9, c: C.p, w: 3 }], punti: [[0, 0, C.d, 1, 5]], testi: [[0.9, 4.4, 'qui va a +∞', { c: C.d, b: 1 }], [-4.6, 1.3, 'y = 1', { c: C.s, b: 1 }], [-4.2, 3, 'da sinistra va a 0', { c: C.d, g: 13 }]] }); }
function figObl() { return G({ h: 215, alt: 'La funzione radice di x al quadrato più 3x più 1 si appiccica alla retta y uguale x più 3 mezzi.', x: [-0.7, 7], y: [-0.9, 8.6], seg: [[0, 1.5, 6.6, 8.1, C.s, 1]], curve: [{ f: function (x) { return M.sqrt(x * x + 3 * x + 1); }, da: 0, a: 6.6, c: C.p, w: 3 }], fre: [[1.4, 5.2, 0.75, 2.5, C.mu]], testi: [[0.35, 5.9, 'y = x + 3/2', { c: C.s, b: 1 }], [3.3, 2.7, '√(x² + 3x + 1)', { c: C.p, b: 1 }]] }); }
function figLogx() { return G({ h: 210, alt: 'x più logaritmo di x e la retta y uguale x: la distanza continua a crescere anche se la pendenza va a 1.', x: [-1, 13], y: [-1.6, 15], seg: [[0, 0, 12, 12, C.s, 1], [3, 3, 3, 3 + M.log(3), C.d], [11, 11, 11, 11 + M.log(11), C.d]], curve: [{ f: function (x) { return x + M.log(x); }, da: 0.35, a: 11.8, c: C.p, w: 3 }], testi: [[1.6, 10.5, 'x + log x', { c: C.p, b: 1 }], [8.3, 5.6, 'y = x', { c: C.s, b: 1 }], [3.5, 1.5, 'il distacco cresce', { c: C.d, g: 13 }]] }); }
function figConv() { function f(x) { return 0.42 * (x - 2.2) * (x - 2.2) + 0.6; } var a = 0.7, b = 4, l = 0.45, m = l * a + (1 - l) * b, h = l * f(a) + (1 - l) * f(b); return G({ h: 215, alt: 'Curva convessa: il segmento fra due punti del grafico sta sopra la curva.', x: [-0.5, 5.2], y: [-0.7, 3.4], seg: [[a, f(a), b, f(b), C.s], [a, 0, a, f(a), C.mu, 1], [b, 0, b, f(b), C.mu, 1], [m, 0, m, h, C.mu, 1]], curve: [{ f: f, da: -0.1, a: 4.6, c: C.p, w: 3 }], punti: [[a, f(a), C.s, 0, 5], [b, f(b), C.s, 0, 5], [m, h, C.s, 0, 5], [m, f(m), C.p, 0, 5]], testi: [[a - 0.07, -0.45, 'x', { b: 1 }], [b - 0.07, -0.45, 'y', { b: 1 }], [1.75, -0.45, 'λx + (1 − λ)y', { b: 1 }], [1.2, 2.45, 'segmento: sopra', { c: C.s, b: 1 }]] }); }
function figFlesso() { return G({ h: 200, alt: 'L’arcotangente: convessa a sinistra di zero, concava a destra; in zero cambia e la tangente la attraversa.', x: [-4.2, 4.4], y: [-2.1, 2.3], seg: [[-1.7, -1.7, 1.7, 1.7, C.s, 1]], curve: [{ f: M.atan, da: -4, a: 0, c: C.ok, w: 3 }, { f: M.atan, da: 0, a: 4, c: C.d, w: 3 }], punti: [[0, 0, C.s, 0, 5]], testi: [[-3.9, -0.75, 'convessa', { c: C.ok, b: 1 }], [2.4, 0.75, 'concava', { c: C.d, b: 1 }], [0.35, -0.65, 'flesso', { c: C.s, b: 1 }]] }); }
function figDueConv() { function a(x) { return M.exp(0.28 * x); } function b(x) { return a(x) + 0.55 * M.sin(2.2 * x) * 0.5; } var p = [], k, x; for (k = 1; k <= 3; k++) { x = k * M.PI / 2.2; p.push([x, a(x), C.s, 0, 5]); } return G({ h: 200, alt: 'Schema ingrandito: due curve che salgono e si intrecciano toccandosi più volte.', x: [-0.4, 5.4], y: [-0.5, 4.8], curve: [{ f: a, da: 0, a: 5.1, c: C.p, w: 2.5 }, { f: b, da: 0, a: 5.1, c: C.ok, w: 2.5 }], punti: p, testi: [[0.5, 3.8, 'si incrociano infinite volte', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi', 'b9', {
'l58': { filo: 'Lo studio di funzione non è un rito in sette passi: è un modo per <b>rispondere a domande</b>. Qui trovi la lista, ma soprattutto che cosa ogni passo ti fa sapere.' },
'l59': { filo: 'Che cosa fa il grafico quando esce dal foglio? Se si appiccica a una retta, quella è un <b>asintoto</b>. Verticale, orizzontale, obliquo: tre definizioni, tre controlli.' },
'l60': { filo: 'Due strade possono salire tutte e due, ma una curva verso l’alto e l’altra verso il basso. La <b>derivata seconda</b> vede questa differenza, e i punti in cui la curva cambia sono i flessi.' },

'l58-1': { domanda: 'A che cosa serve uno studio di funzione, e in che ordine si fa?', pezzi: [
 ['p', 'Serve a due cose: disegnare il grafico, oppure rispondere a una domanda precisa, tipo «quante soluzioni ha f(x) = 3?». Nel secondo caso <b>non fai tutto</b>: fai solo i passi che ti danno la risposta.'],
 ['fig', figLista(), 'A sinistra l’indispensabile, a destra le rifiniture.'],
 ['tab', ['passo', 'che cosa guadagni'], [['1. simmetrie', 'f pari o dispari: studi solo x ≥ 0. Periodica: studi un periodo'], ['2. dominio', 'dove spezzare l’asse. Ogni pezzo si studia da solo'], ['3. segno di f′', 'dove sale, dove scende, massimi e minimi'], ['4. limiti agli estremi di ogni pezzo', 'come entra e come esce dal foglio'], ['5. segno di f', 'dove sta sopra o sotto l’asse x'], ['6. asintoti', 'la forma lontano'], ['7. segno di f″', 'come curva']]],
 ['p', 'La prof aggiunge un ottavo punto, «lipschitzianità»: non serve per disegnare, è un’altra domanda e la trovi nella lezione 63.'],
 ['h', 'I conti si controllano da soli'],
 ['p', 'Il bello è che i passi si parlano. Se f′ dice «sale» e i limiti dicono «parte da +∞ e arriva a 0», c’è un errore. Prima di andare avanti, <b>confronta</b> monotonia e limiti in ogni pezzo.'],
 ['es', 'solo i passi che servono (costruito)', 'Quante soluzioni ha x⁴ − 4x = 1?', ['f(x) = x⁴ − 4x: dominio ℝ, nessuna simmetria.', 'f′ = 4(x³ − 1): scende fino a 1, poi sale. f(1) = −3.', 'I limiti sono +∞ da tutte e due le parti, e 1 > −3.'], 'Due soluzioni. Niente asintoti, niente derivata seconda, niente disegno preciso.'],
 ['p', 'Simmetrie: <b>pari</b> se f(−x) = f(x), grafico specchiato nell’asse y; <b>dispari</b> se f(−x) = −f(x), grafico ruotato di mezzo giro attorno all’origine. Una dispari definita in 0 vale 0 in 0.'],
 ['idea', 'Il disegno è un riassunto di quello che hai dimostrato, non una dimostrazione. Se una cosa la vedi solo dal disegno, manca un passaggio.'],
 ['err', 'Calcolare i limiti solo a ±∞. Se il dominio è ]−∞, 2[ ∪ ]2, +∞[ gli estremi sono quattro: −∞, 2 da sinistra, 2 da destra, +∞.'],
 ['ricorda', ['I quattro passi da fare sempre.', 'I tre per il disegno.', 'Che cosa ti dà ogni passo.', 'Pari e dispari.', 'Il controllo fra monotonia e limiti.']],
 ['prova', [['Quanti limiti per 1/(x² − 9)?', 'Sei: ±∞ e due per ciascuno dei punti ±3 (con la simmetria ne bastano tre).'], ['x⁵ + sen x è pari o dispari?', 'Dispari.'], ['Per contare le soluzioni di f = λ serve f″?', 'No.']]]
] },

'l58-2': { domanda: 'Come si studia x³/(x² − 1) dall’inizio alla fine?', pezzi: [
 ['p', 'È l’esempio completo della lezione. Seguilo una volta con il disegno accanto, poi rifallo a foglio bianco.'],
 ['fig', figF(), 'Tre pezzi separati dalle rette x = −1 e x = 1.'],
 ['passi', 'I passi', [['f(−x) = −f(x)', 'dispari: il lato sinistro è gratis'], ['dominio x ≠ ±1', 'tre pezzi: ]−∞, −1[, ]−1, 1[, ]1, +∞['], ['f → +∞ per x → +∞', 'raccolgo: x/(1 − 1/x²)'], ['f → +∞ per x → 1⁺,  f → −∞ per x → 1⁻', '1/0⁺ e 1/0⁻. In −1 per simmetria: +∞ da destra, −∞ da sinistra'], ['f = 0 solo in 0', 'positiva in ]−1, 0[ e in ]1, +∞['], ['f′ = x²(x² − 3)/(x² − 1)²', 'il segno è quello di x² − 3']]],
 ['tab', ['intervallo', 'f'], [[']−∞, −√3[', 'strettamente crescente'], [']−√3, −1[', 'strettamente decrescente'], [']−1, 1[', 'strettamente decrescente (in 0 f′ = 0, ma è un punto isolato)'], [']1, √3[', 'strettamente decrescente'], [']√3, +∞[', 'strettamente crescente']]],
 ['p', 'Quindi −√3 è di massimo locale, con valore −3√3/2, e √3 è di minimo locale, con valore 3√3/2 (circa 2,598). Il massimo locale è <b>più basso</b> del minimo locale: niente di strano, sono su pezzi diversi.'],
 ['h', 'Adesso le domande'],
 ['tab', ['f(x) = λ', 'soluzioni'], [['|λ| > 3√3/2', '3'], ['|λ| = 3√3/2', '2'], ['|λ| < 3√3/2', '1']]],
 ['p', 'Si contano pezzo per pezzo. Il pezzo centrale va da +∞ a −∞: dà sempre esattamente una soluzione. Le altre vengono dai pezzi laterali. Da qui: f è surgettiva su ℝ, ma non iniettiva.'],
 ['es', 'un conto (costruito)', 'Quante soluzioni ha f(x) = 3? E f(x) = 2?', ['3√3/2 è circa 2,598.', '3 è più grande: una al centro e due in ]1, +∞[.', '2 è più piccolo: solo quella al centro.'], 'Tre e una.'],
 ['err', 'Scrivere «f è decrescente in ]−√3, √3[». Il dominio ha due buchi. In −1,5 f vale −2,7; in −0,5 vale circa 0,17: andando a destra è salita. Si elencano i tre intervalli <b>separati</b>.'],
 ['ricorda', ['I limiti in 1 da destra e da sinistra.', 'La derivata fattorizzata.', 'La tabella dei cinque intervalli.', 'Perché 0 non è un massimo né un minimo.', 'Il conto delle soluzioni.']],
 ['prova', [['Perché in 0 f′ = 0 ma non c’è un massimo?', 'f′ è negativa prima e dopo: è un flesso.'], ['f ha massimo assoluto?', 'No: va a +∞.'], ['Quante soluzioni ha x³ = 5(x² − 1)?', 'Tre: è f(x) = 5, e x = ±1 non sono soluzioni.']]]
] },

'l58-3': { domanda: 'Che aspetto ha x − sen x?', pezzi: [
 ['p', 'Una scala mobile con delle ondine: sale sempre, ma non sempre alla stessa velocità. Ogni tanto si ferma per un istante, senza mai tornare indietro.'],
 ['passi', 'Lo studio', [['f(−x) = −f(x)', 'dispari'], ['dominio ℝ, regolare', 'nessun problema'], ['f′ = 1 − cos x ≥ 0', 'nulla solo in 2kπ'], ['i punti 2kπ sono isolati', 'monotonia III: strettamente crescente'], ['f(x) ≥ x − 1 → +∞', 'confronto. A −∞ va a −∞ perché è dispari'], ['f(0) = 0', 'quindi f > 0 per x > 0 e f < 0 per x < 0']]],
 ['fig', figGobbe(), 'Resta sempre nella striscia fra x − 1 e x + 1.'],
 ['p', 'Le informazioni sulla monotonia da sole sarebbero compatibili con una retta. Per vedere le gobbe serve un’altra idea: confrontare con le rette y = x, y = x + 1, y = x − 1.'],
 ['tab', ['tocca', 'quando'], [['y = x', 'sen x = 0'], ['y = x + 1', 'sen x = −1'], ['y = x − 1', 'sen x = 1']]],
 ['p', 'Dallo studio esce anche una disuguaglianza utile: <b>sen x < x per ogni x > 0</b>. È proprio f(x) > f(0) = 0.'],
 ['es', 'stesso ragionamento (costruito)', 'g(x) = 2x + cos(2x): è crescente? È iniettiva?', ['g′ = 2 − 2·sen(2x) ≥ 0.', 'Nulla quando sen(2x) = 1, cioè x = π/4 + kπ: punti isolati.', 'Monotonia III: strettamente crescente, quindi iniettiva.', 'g ≥ 2x − 1 → +∞ e g ≤ 2x + 1 → −∞ a −∞: anche surgettiva.'], 'Sì e sì: g(x) = λ ha sempre una sola soluzione.'],
 ['int', 'x − sen x ha un asintoto obliquo? Il rapporto f(x)/x tende a 1, ma f(x) − x = −sen x non ha limite. Quindi no: gira attorno alla retta y = x senza mai appiccicarsi. È il controesempio della prossima lezione.'],
 ['err', 'Dire che nei punti in cui f′ = 0 c’è un massimo o un minimo. Qui f′ si annulla infinite volte e di massimi o minimi non ce n’è nemmeno uno.'],
 ['ricorda', ['f′ ≥ 0 con zeri isolati.', 'Il confronto con x − 1.', 'Le tre rette della striscia.', 'sen x < x per x > 0.', 'Perché non ci sono massimi.']],
 ['prova', [['Quante soluzioni ha x − sen x = 100?', 'Una.'], ['Per quali x vale sen x > x?', 'x < 0.'], ['x − 2·sen x è crescente?', 'No: f′ = 1 − 2cos x è negativa vicino a 0.']]]
] },

'l59-1': { domanda: 'Quando una retta verticale o orizzontale è un asintoto?', pezzi: [
 ['tab', ['asintoto', 'definizione', 'in parole'], [['verticale x = x₀', 'f → +∞ o −∞ per x → x₀, anche da un lato solo', 'vicino a x₀ il grafico esplode'], ['orizzontale y = ℓ a +∞', 'f → ℓ ∈ ℝ per x → +∞', 'lontano il grafico si appiattisce su ℓ']]],
 ['p', 'A −∞ si fa un controllo separato: può esserci un altro asintoto, o nessuno.'],
 ['fig', figAsin(), 'e^{1/x}: un asintoto verticale, ma solo da destra, e uno orizzontale.'],
 ['p', 'Guarda bene lo 0. Da destra 1/x → +∞ e la funzione esplode. Da sinistra 1/x → −∞ e la funzione va a 0, tranquillissima. Per questo i due lati si controllano <b>sempre</b> tutti e due.'],
 ['h', 'Non basta che ci sia un problema nel dominio'],
 ['tab', ['funzione, in x = 0', 'che cosa fa', 'asintoto?'], [['1/x', '±∞', 'sì'], ['sen x/x', '→ 1', 'no: solo un buco'], ['(1/x)·sen(1/x)', 'oscilla sempre di più, senza limite', 'no'], ['arctg(1/x)', '→ π/2 e −π/2', 'no: un salto']]],
 ['p', 'Il terzo caso è il più sottile: la funzione <b>non è limitata</b> vicino a 0, ma torna anche a 0 infinite volte. Non avendo limite, niente asintoto.'],
 ['h', 'Avvicinarsi da sopra, da sotto, o né l’uno né l’altro'],
 ['p', 'Per x → +∞: 1/(1 + x²) scende verso 0 da <b>sopra</b>; arctg x sale verso π/2 da <b>sotto</b>; sen x/x va a 0 passando da una parte all’altra infinite volte. Tutti e tre hanno un asintoto orizzontale. Per disegnare guarda il segno di f(x) − ℓ.'],
 ['es', 'tutti gli asintoti (costruito)', 'f(x) = (2x² − 2)/(x² − 3x + 2).', ['Denominatore (x − 1)(x − 2), numeratore 2(x − 1)(x + 1).', 'In 1: semplifico, 2(x + 1)/(x − 2) → −4. Niente asintoto.', 'In 2: 6/0, da destra +∞ e da sinistra −∞. Asintoto x = 2.', 'A ±∞ tende a 2: asintoto y = 2 da tutte e due le parti.'], 'Due rette: x = 2 e y = 2.'],
 ['err', 'Scrivere «il denominatore è 0, quindi asintoto verticale». In 1 il denominatore è 0 e non succede niente di grave. Il limite va <b>calcolato</b>.'],
 ['err', 'Pensare che il grafico non possa attraversare un asintoto orizzontale. sen x/x lo fa infinite volte.'],
 ['ricorda', ['Le due definizioni.', 'e^{1/x} dai due lati.', 'Perché (1/x)·sen(1/x) non ha asintoto.', 'Da sopra, da sotto, nessuno dei due.', 'Prima semplifica, poi decidi.']],
 ['prova', [['log x ha un asintoto verticale?', 'Sì, x = 0, da destra.'], ['Asintoti orizzontali di arctg x?', 'π/2 a +∞ e −π/2 a −∞.'], ['e^x?', 'y = 0 a −∞, nessuno a +∞.']]]
] },

'l59-2': { domanda: 'Come trovi un asintoto obliquo?', pezzi: [
 ['p', 'Alcune funzioni lontano somigliano a una retta in salita. Vuoi trovare la retta giusta, cioè la pendenza m e l’altezza n, e vuoi che la distanza fra le due vada a <b>zero</b>.'],
 ['f', 'y = mx + n, con m ≠ 0, è asintoto obliquo a +∞ se f(x) − mx − n → 0', [['m = 0', 'sarebbe un asintoto orizzontale'], ['a −∞', 'definizione uguale, controllo separato']]],
 ['f', '(1) f(x)/x → m    e    (2) f(x) − mx → n', [['teorema', 'l’asintoto c’è se e solo se tutti e due i limiti esistono finiti, con m ≠ 0'], ['ordine', 'prima m, poi n: il secondo usa m']]],
 ['passi', 'Dimostrazione', [['se c’è l’asintoto: f(x)/x = (f(x) − mx − n)/x + m + n/x', 'aggiungo e tolgo mx + n'], ['→ 0 + m + 0', 'il primo numeratore va a 0. È la (1)'], ['f(x) − mx = (f(x) − mx − n) + n → n', 'è la (2)'], ['viceversa, dalla (2): f(x) − mx − n → 0', 'è la definizione']]],
 ['p', 'Hai notato? Al ritorno basta la (2). La (1) serve a <b>trovare</b> m, che altrimenti non sapresti.'],
 ['es', 'da lezione', '√(x² + 3x + 1) per x → +∞.', ['m: √(x² + 3x + 1)/x = √(1 + 3/x + 1/x²) → 1.', 'n: √(x² + 3x + 1) − x = (3x + 1)/(√(x² + 3x + 1) + x) → 3/2.'], 'y = x + 3/2.'],
 ['fig', figObl(), 'Il 3/2 non si vede a occhio dalla formula: si calcola.'],
 ['es', 'stessa funzione, dall’altra parte (costruito)', '√(x² + 3x + 1) per x → −∞.', ['Per x < 0 si ha √(x²) = −x, quindi il rapporto con x tende a −1: m = −1.', 'n: √(x² + 3x + 1) + x = (3x + 1)/(√(x² + 3x + 1) − x) → 3/(−2).'], 'y = −x − 3/2. Due asintoti diversi per la stessa funzione.'],
 ['p', 'Con le frazioni va ancora meglio: x³/(x² − 1) = x + x/(x² − 1). Il secondo pezzo va a 0, quindi l’asintoto è y = x. E per x > 1 quel pezzo è positivo: il grafico sta <b>sopra</b> la retta.'],
 ['h', 'La (1) da sola non basta'],
 ['p', 'x − sen x: f(x)/x → 1, ma f(x) − x = −sen x non ha limite. x + √x: f(x)/x → 1, ma f(x) − x = √x → +∞. In tutti e due i casi niente asintoto.'],
 ['err', 'Scrivere √(x² + 3x + 1) ≈ √(x²) = x e concludere y = x. Il 3x sotto la radice pesa: sposta la retta di 3/2.'],
 ['ricorda', ['La definizione.', 'I due limiti, in ordine.', 'La dimostrazione nei due versi.', 'L’esempio con la radice, a +∞ e a −∞.', 'Due casi in cui la (1) vale e la (2) no.']],
 ['prova', [['Asintoto di (x² + 1)/x?', 'y = x a ±∞ (più x = 0 verticale).'], ['x + e^{−x} a +∞?', 'y = x.'], ['x² ha asintoti obliqui?', 'No: f(x)/x → ±∞.']]]
] },

'l59-3': { domanda: 'La derivata può dirti se c’è un asintoto obliquo?', pezzi: [
 ['p', 'Se una curva si appiccica a una retta di pendenza 2, sembra ovvio che anche la sua pendenza vada a 2. Quasi. La derivata è un <b>indizio</b>, non una prova.'],
 ['tab', ['per x → +∞, f′ →', 'conclusione'], [['ℓ ≠ 0 finito', 'se l’asintoto c’è, m = ℓ. Ma devi ancora controllare n'], ['0', 'nessun asintoto obliquo'], ['+∞ o −∞', 'nessun asintoto obliquo'], ['non ha limite', 'non sai niente: può esserci lo stesso']]],
 ['p', 'Perché? Se f′ → ℓ allora anche f(x)/x → ℓ: quando f va all’infinito è De L’Hôpital, f′/1. Quindi m, se esiste, può essere solo ℓ.'],
 ['fig', figLogx(), 'Le pendenze diventano uguali, ma il distacco (in rosa) cresce sempre.'],
 ['es', 'i quattro casi, da lezione', 'x⁴ − x;  log x;  x + log x;  x + sen(x⁴)/x.', ['x⁴ − x: f′ = 4x³ − 1 → +∞. Niente asintoto.', 'log x: f′ = 1/x → 0. Niente asintoto obliquo.', 'x + log x: f′ → 1, candidato m = 1. Ma f(x) − x = log x → +∞: niente.', 'x + sen(x⁴)/x: f(x) − x → 0, quindi y = x è asintoto. Eppure f′ contiene 4x²·cos(x⁴), che oscilla sempre di più.'], 'Solo l’ultima ha l’asintoto, ed è proprio quella in cui f′ non ha limite.'],
 ['p', 'L’ultimo esempio fa effetto: ondine sempre più basse ma sempre più fitte. L’altezza va a 0, la pendenza no.'],
 ['idea', 'Quando conviene usare f′? Quando vuoi <b>escludere</b> in fretta: se f′ → 0 o ±∞ hai finito. Se invece vuoi trovare la retta, vai diretto con i due limiti dell’unità precedente.'],
 ['es', 'esclusione rapida (costruito)', 'log(x² + 1) + √x ha un asintoto obliquo a +∞?', ['f′ = 2x/(x² + 1) + 1/(2√x) → 0.'], 'No. E neanche orizzontale, perché f → +∞.'],
 ['err', 'Scrivere «f′ → 1, quindi y = x + n». Con x + log x non c’è nessun n che vada bene.'],
 ['ricorda', ['La tabella dei quattro casi.', 'Perché m deve essere ℓ.', 'x + log x.', 'x + sen(x⁴)/x.', 'Quando la derivata conviene.']],
 ['prova', [['f′ → 3: può avere asintoto y = 2x?', 'No: m sarebbe 3.'], ['√(x² + 1): f′ → 1. C’è l’asintoto?', 'Sì, y = x, ma va verificato: √(x² + 1) − x → 0.'], ['x + √x?', 'f′ → 1 ma f(x) − x → +∞: no.']]]
] },

'l60-1': { domanda: 'Che cosa vuol dire che una funzione è convessa?', pezzi: [
 ['p', 'Prendi due punti del grafico e tendi un filo fra loro. Se il filo sta sempre sopra il grafico, la funzione è <b>convessa</b>: una ciotola. Se sta sempre sotto, è <b>concava</b>: una cupola.'],
 ['fig', figConv(), 'Alla stessa x, il punto sul segmento è più in alto di quello sulla curva.'],
 ['f', 'f(λx + (1 − λ)y) ≤ λf(x) + (1 − λ)f(y)  per ogni x, y in I e λ in ]0, 1[', [['λx + (1 − λ)y', 'un punto fra x e y: con λ = 1/2 è il punto medio'], ['a sinistra', 'l’altezza della curva in quel punto'], ['a destra', 'l’altezza del segmento nello stesso punto']]],
 ['tab', ['disuguaglianza', 'nome'], [['≤', 'debolmente convessa'], ['< per x ≠ y', 'strettamente convessa'], ['≥', 'debolmente concava'], ['> per x ≠ y', 'strettamente concava']]],
 ['p', 'La definizione <b>non parla di derivate</b>. Vale anche per |x|, che in 0 ha un angolo ed è debolmente convessa.'],
 ['h', 'Deboli ma non strette'],
 ['p', 'Una retta coincide con il suo segmento: c’è sempre l’uguale. Quindi è debolmente convessa <b>e</b> debolmente concava. Una ciotola con il fondo piatto è debolmente convessa ma non strettamente: sul fondo il segmento e il grafico coincidono.'],
 ['es', 'x² con la definizione (costruito)', 'Verifica che x² è strettamente convessa, con λ = 1/2.', ['Sinistra: ((x + y)/2)² = (x² + 2xy + y²)/4.', 'Destra: (x² + y²)/2.', 'Destra − sinistra = (x² − 2xy + y²)/4 = (x − y)²/4 > 0 se x ≠ y.'], 'Il segmento sta sopra di (x − y)²/4. Con λ qualunque viene λ(1 − λ)(x − y)².'],
 ['int', 'Una disuguaglianza gratis: per una convessa, la funzione della media è ≤ della media delle funzioni. Con e^x: e^{(a + b)/2} ≤ (e^a + e^b)/2.'],
 ['err', 'Confondere convessa con crescente. x² è convessa e per x < 0 scende. e^{−x} è convessa e scende sempre. La convessità dice come <b>curva</b>, non dove va.'],
 ['ricorda', ['La definizione con il segmento.', 'Che cosa sono i due membri.', 'Debole contro stretta.', 'Perché una retta è entrambe.', 'Convessa non vuol dire crescente.']],
 ['prova', [['|x| è strettamente convessa?', 'No: fra 1 e 2 coincide con il segmento.'], ['−f di una f convessa?', 'È concava.'], ['Con λ = 1/4, x = 0, y = 4: quale punto?', '3.']]]
] },

'l60-2': { domanda: 'Come leggi la convessità dalla derivata seconda?', pezzi: [
 ['p', 'In una ciotola, camminando verso destra, la pendenza aumenta: prima scendi, poi vai in piano, poi sali. Pendenza che aumenta vuol dire f′ crescente, cioè f″ ≥ 0.'],
 ['tab', ['su un intervallo', 'f è'], [['f″ ≥ 0', 'debolmente convessa'], ['f″ > 0', 'strettamente convessa'], ['f″ ≤ 0', 'debolmente concava'], ['f″ < 0', 'strettamente concava']]],
 ['p', 'Un <b>flesso</b> è un punto del grafico in cui la concavità cambia: da ciotola a cupola o viceversa.'],
 ['fig', figFlesso(), 'arctg x: in 0 cambia la curvatura e la tangente attraversa il grafico.'],
 ['es', 'da lezione', 'arctg x.', ['f′ = 1/(1 + x²), f″ = −2x/(1 + x²)².', 'f″ ≥ 0 per x ≤ 0, f″ ≤ 0 per x ≥ 0.'], 'Convessa in ]−∞, 0], concava in [0, +∞[, flesso in 0. Con f′(0) = 1: la tangente nel flesso non è orizzontale.'],
 ['h', 'Flesso e f″ = 0'],
 ['f', 'f regolare e x₀ di flesso  ⟹  f″(x₀) = 0', [['viceversa', 'falso: x⁴ ha f″(0) = 0 ma f″ = 12x² ≥ 0 dai due lati, quindi resta una ciotola'], ['per concludere', 'f″ deve <b>cambiare segno</b>']]],
 ['p', 'E il flesso delle derivate successive, lezione 52? È lo stesso. Se f′(x₀) = f″(x₀) = 0 e f‴(x₀) > 0, applichi monotonia I a f″: è negativa prima e positiva dopo, quindi la funzione passa da concava a convessa.'],
 ['es', 'flessi veri e finti (costruito)', 'f(x) = x⁵/20 − x⁴/6.', ['f′ = x⁴/4 − 2x³/3, f″ = x³ − 2x² = x²(x − 2).', 'f″ = 0 in 0 e in 2.', 'In 0: x² ≥ 0 e x − 2 < 0, negativa dai due lati. Non è un flesso.', 'In 2: negativa prima, positiva dopo. Flesso.'], 'Un solo flesso, x = 2.'],
 ['idea', 'Nello schema dei segni, un fattore al quadrato non cambia mai segno: i suoi zeri non danno flessi, come non danno massimi né minimi quando sta in f′.'],
 ['err', 'Chiamare «flesso» ogni soluzione di f″ = 0. È come dire che ogni punto stazionario è un massimo.'],
 ['ricorda', ['La tabella di f″.', 'Perché f″ ≥ 0 vuol dire f′ crescente.', 'arctg x e il suo flesso.', 'Il controesempio x⁴.', 'Il collegamento con f‴.']],
 ['prova', [['e^x + x?', 'f″ = e^x > 0: strettamente convessa.'], ['Flessi di x³ − 3x²?', 'x = 1: f″ = 6x − 6 cambia segno.'], ['log x?', 'f″ = −1/x² < 0: strettamente concava.']]]
] },

'l60-3': { domanda: 'Fin dove ti puoi fidare del disegno?', pezzi: [
 ['p', 'Finiamo l’esempio della lezione 58 e poi guardiamo tre cose che «si vedono dal disegno» e sono false.'],
 ['passi', 'Convessità di x³/(x² − 1)', [['f″ = 2x(x² + 3)/(x² − 1)³', 'dopo aver raccolto'], ['x² + 3 > 0 sempre', 'non conta per il segno'], ['x > 0 per x > 0;  (x² − 1)³ > 0 per |x| > 1', 'i due fattori che decidono'], ['concava in ]−∞, −1[ e in ]0, 1[;  convessa in ]−1, 0[ e in ]1, +∞[', 'prodotto dei segni']]],
 ['p', 'Flessi: la concavità cambia in −1, 0 e 1. Ma −1 e 1 non stanno nel dominio: lì il grafico non c’è. L’unico flesso è <b>x = 0</b>.'],
 ['h', 'Tre tranelli'],
 ['tab', ['sembra vero', 'invece'], [['una strettamente convessa ha un minimo', 'e^x non ce l’ha'], ['una convessa ha un solo punto di minimo', 'se è solo debolmente convessa può averne un intervallo intero (fondo piatto). Se è strettamente convessa, al più uno'], ['due curve crescenti e strettamente convesse si incontrano al più due volte', 'possono incontrarsi infinite volte']]],
 ['p', 'Il terzo è l’esercizio lasciato a lezione. Ecco una soluzione: prendi una funzione molto convessa e aggiungile un’ondina minuscola, troppo debole per rovinarle la curvatura.'],
 ['es', 'due curve che si intrecciano (costruito)', 'a(x) = e^x + x² e b(x) = e^x + x² + (sen x)/10, per x > 0.', ['a′ = e^x + 2x > 0, a″ = e^x + 2 > 0.', 'b′ = e^x + 2x + (cos x)/10 > 0, b″ = e^x + 2 − (sen x)/10 > 0.', 'a(x) = b(x) quando sen x = 0: x = π, 2π, 3π, …'], 'Strettamente crescenti e convesse tutte e due, con infiniti punti in comune.'],
 ['fig', figDueConv(), 'Schema con l’ondina ingrandita: nella realtà a occhio non la vedresti.'],
 ['p', 'Una cosa vera invece c’è: se f è derivabile e debolmente convessa, <b>f′ è debolmente crescente</b>. Da qui: se f′(x₀) = 0, allora prima f scende e dopo sale, quindi x₀ è un punto di minimo <b>assoluto</b>.'],
 ['es', 'usarlo (costruito)', 'Minimo di f(x) = e^x + e^{−x} su ℝ.', ['f″ = e^x + e^{−x} > 0: strettamente convessa.', 'f′ = e^x − e^{−x} = 0 solo in 0.'], 'Minimo assoluto f(0) = 2, senza studiare i limiti.'],
 ['err', 'Contare come flesso un punto fuori dal dominio. In −1 e 1 cambia la concavità, ma non c’è un punto del grafico.'],
 ['ricorda', ['f″ dell’esempio e i suoi segni.', 'Perché c’è un solo flesso.', 'I tre tranelli.', 'La costruzione con l’ondina.', 'Convessa e stazionario: minimo assoluto.']],
 ['prova', [['Quanti punti di minimo può avere x⁴ + e^x?', 'Uno: strettamente convessa e va a +∞ ai due lati.'], ['1/x ha un flesso in 0?', 'No: 0 non è nel dominio.'], ['f convessa con f′(3) = 0: che cos’è 3?', 'Un punto di minimo assoluto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
