/* Teoria del Blocco 5 di Analisi, prima parte · lezioni 28-31 della prof.ssa Ghisi (o piccolo, sviluppi base, limiti con parametro, derivata).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b5_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function figO() { return D.piano({ w: 330, h: 220, alt: 'Vicino a zero x al quadrato resta molto sotto la retta y uguale x: il rapporto fra i due va a zero.', x: [-0.12, 1.25], y: [-0.16, 1.2], nx: 'x', ny: '', tx: [[0.2, '0,2'], [0.5, '0,5'], [1, '1']], seg: [[0.5, 0, 0.5, 0.5, C.mu, 1], [0.2, 0, 0.2, 0.2, C.mu, 1]], curve: [{ f: function (x) { return x; }, da: 0, a: 1.12, c: C.p }, { f: function (x) { return x * x; }, da: 0, a: 1.08, c: C.d }], punti: [[0.5, 0.5, C.p, 0, 4], [0.5, 0.25, C.d, 0, 4], [0.2, 0.2, C.p, 0, 4], [0.2, 0.04, C.d, 0, 4]], testi: [[0.52, 0.8, 'g = x', { c: C.p, b: 1 }], [0.86, 0.45, 'f = x²', { c: C.d, b: 1 }], [0.1, 1.05, 'f/g: metà, poi un quinto', { g: 13 }]] }); }
function figScatole() {
 var h = '', r = function (x, y, w, a, c, t) { h += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + a + '" rx="12" fill="none" stroke="' + c + '" stroke-width="2"/>' + s(x + 12, y + 20, t, { c: c, b: 1 }); };
 r(6, 6, 318, 176, C.d, 'o(x)'); r(66, 38, 250, 134, C.s, 'o(x²)'); r(132, 70, 174, 92, C.ok, 'o(x³)');
 h += s(18, 120, 'x²', { b: 1 }) + s(82, 130, 'x³', { b: 1 }) + s(176, 130, 'x⁴, x⁵, …', { b: 1 });
 return T.svg(330, 190, 'Scatole una dentro l’altra per x che tende a zero: o di x contiene o di x al quadrato, che contiene o di x al cubo.', h);
}
function figBase() { return [D.piano({ w: 190, h: 170, alt: 'Seno e retta y uguale x: vicino a zero si confondono.', x: [-1.9, 2.1], y: [-1.7, 1.9], nx: '', ny: '', curve: [{ f: function (x) { return x; }, da: -1.6, a: 1.7, c: C.mu, tr: 1, w: 2 }, { f: M.sin, da: -1.8, a: 2, c: C.p }], testi: [[0.75, 0.35, 'sen x', { c: C.p, b: 1 }], [0.3, 1.5, 'x', { b: 1 }]] }), D.piano({ w: 190, h: 170, alt: 'Coseno e parabola 1 meno x al quadrato mezzi: vicino a zero si confondono.', x: [-2.2, 2.3], y: [-1.3, 1.7], nx: '', ny: '', curve: [{ f: function (x) { return 1 - x * x / 2; }, da: -2, a: 2, c: C.mu, tr: 1, w: 2 }, { f: M.cos, da: -2.1, a: 2.1, c: C.d }], testi: [[0.9, 1.05, 'cos x', { c: C.d, b: 1 }], [-2.15, 1.32, '1 − x²/2', { b: 1 }]] })]; }
function figDue() { return D.piano({ w: 330, h: 210, alt: 'La funzione dell’esempio e la curva 2 fratto x salgono insieme a più infinito vicino a zero.', x: [-0.1, 1.3], y: [-2, 24], nx: 'x', ny: '', tx: [[0.5, '0,5'], [1, '1']], curve: [{ f: function (x) { return 2 / x; }, da: 0.09, a: 1.2, c: C.mu, tr: 1, w: 2 }, { f: function (x) { return (M.tan(x) + M.exp(x) - M.cos(x)) / x / M.sin(x); }, da: 0.105, a: 1.2, c: C.p }], testi: [[0.3, 13, 'la funzione dell’esempio', { c: C.p, b: 1 }], [0.3, 9.6, 'tratteggiata: 2/x', { g: 13 }]] }); }
function figQuattro() { return D.piano({ w: 330, h: 210, alt: 'La funzione si avvicina a 4 quando x tende a zero dai due lati.', x: [-1.3, 1.5], y: [-0.7, 5.6], nx: 'x', ny: '', seg: [[-1.2, 4, 1.4, 4, C.mu, 1]], curve: [{ f: function (x) { return (x * x + M.pow(M.sin(x + M.pow(x, 4)), 2)) / (1 - M.cos(x)); }, da: -1.2, a: -0.01, c: C.p }, { f: function (x) { return (x * x + M.pow(M.sin(x + M.pow(x, 4)), 2)) / (1 - M.cos(x)); }, da: 0.01, a: 1.3, c: C.p }], punti: [[0, 4, C.p, 1, 5]], testi: [[0.08, 4.4, '4', { b: 1 }], [0.25, 1.6, 'in 0 non è definita,', { g: 13 }], [0.25, 0.85, 'ma tende a 4', { c: C.ok, b: 1 }]] }); }
function figSucc() { var a = [], n; for (n = 1; n <= 11; n++) { a.push([n, n * M.atan(1 / n), C.ok, 0, 4]); a.push([n, n * M.atan(n / (n + 1)), C.d, 0, 4]); } return D.piano({ w: 330, h: 210, alt: 'n per arcotangente di 1 su n si ferma a 1, n per arcotangente di n su n più 1 cresce senza limite.', x: [-0.6, 12.4], y: [-1.2, 9], nx: 'n', ny: '', ty: [[1, '1']], seg: [[0, 1, 12, 1, C.mu, 1]], punti: a, testi: [[0.7, 7, 'n·arctg(n/(n + 1))', { c: C.d, b: 1 }], [6.6, 2, 'n·arctg(1/n)', { c: C.ok, b: 1 }]] }); }
function figParam() { var h = L(16, 70, 322, 70, C.mu, 1.4) + L(16, 70, 170, 70, C.ok, 5) + L(170, 70, 318, 70, C.d, 5) + '<circle cx="170" cy="70" r="7" fill="' + C.s + '"/>'; h += s(92, 48, 'limite 0', { a: 'middle', c: C.ok, b: 1 }) + s(170, 34, 'limite 2', { a: 'middle', c: C.s, b: 1 }) + s(250, 48, 'limite +∞', { a: 'middle', c: C.d, b: 1 }) + s(170, 98, 'a = 4', { a: 'middle', b: 1 }) + s(20, 98, 'a < 4', {}) + s(280, 98, 'a > 4', {}) + s(170, 126, 'il gradino sta dove n^a pareggia n⁴', { a: 'middle', g: 13 }); return T.svg(334, 138, 'Asse del parametro a: limite 0 prima di 4, limite 2 in 4, limite più infinito dopo.', h); }
function figAng() { return [D.piano({ w: 190, h: 160, alt: 'Valore assoluto: in zero c’è uno spigolo, pendenza meno 1 a sinistra e 1 a destra.', x: [-2, 2], y: [-0.7, 2.3], nx: '', ny: '', curve: [{ f: function (x) { return -x; }, da: -1.9, a: 0, c: C.d }, { f: function (x) { return x; }, da: 0, a: 1.9, c: C.ok }], testi: [[-1.95, 0.35, '−1', { c: C.d, b: 1 }], [1.3, 0.35, '+1', { c: C.ok, b: 1 }], [0.1, 1.95, '|x|', { b: 1 }]] }), D.piano({ w: 190, h: 160, alt: 'Radice cubica: in zero la tangente è verticale.', x: [-2, 2], y: [-1.7, 1.7], nx: '', ny: '', curve: [{ f: function (x) { return M.cbrt(x); }, da: -1.9, a: 1.9, c: C.p }], testi: [[0.55, 0.3, '∛x', { c: C.p, b: 1 }], [-1.8, 0.7, 'verticale', { c: C.d, b: 1 }]] })]; }
function par(x) { return 0.25 * x * x + 0.4; }
function figTan() { return D.piano({ w: 330, h: 230, alt: 'Secante per P e Q e retta tangente in P: quando Q scivola verso P la secante diventa la tangente.', x: [-0.6, 5], y: [-0.8, 5.4], nx: 'x', ny: '', tx: [[1.5, 'x₀'], [3.8, 'x₀ + h']], seg: [[1.5, 0, 1.5, par(1.5), C.mu, 1], [3.8, 0, 3.8, par(3.8), C.mu, 1]], curve: [{ f: par, da: 0, a: 4.3, c: C.p }, { f: function (x) { return par(1.5) + 1.325 * (x - 1.5); }, da: 0.9, a: 4.4, c: C.d, w: 2 }, { f: function (x) { return par(1.5) + 0.75 * (x - 1.5); }, da: 0.3, a: 4.7, c: C.ok, w: 2 }], punti: [[1.5, par(1.5), C.s, 0, 5], [3.8, par(3.8), C.s, 0, 5]], testi: [[1.25, 1.5, 'P', { b: 1 }], [3.95, 3.72, 'Q', { b: 1 }], [2, 3.6, 'secante', { c: C.d, b: 1 }], [3.95, 2.1, 'tangente', { c: C.ok, b: 1 }]] }); }
function figErr() { return D.piano({ w: 330, h: 230, alt: 'Fra la curva e la tangente resta un errore che è o piccolo di h.', x: [-0.6, 5], y: [-0.8, 5.4], nx: 'x', ny: '', tx: [[1.5, 'x₀'], [3.8, 'x₀ + h']], seg: [[1.5, 0, 1.5, par(1.5), C.mu, 1], [3.8, 0, 3.8, par(1.5), C.mu, 1], [1.5, par(1.5), 3.8, par(1.5), C.mu, 1], [3.8, par(1.5), 3.8, par(1.5) + 1.725, C.ok, 0], [3.8, par(1.5) + 1.725, 3.8, par(3.8), C.d, 0]], curve: [{ f: par, da: 0, a: 4.2, c: C.p }, { f: function (x) { return par(1.5) + 0.75 * (x - 1.5); }, da: 0.3, a: 4.6, c: C.ok, w: 2 }], punti: [[1.5, par(1.5), C.s, 0, 5]], testi: [[3.95, 3.5, 'o(h)', { c: C.d, b: 1 }], [3.95, 1.75, 'f′(x₀)·h', { c: C.ok, b: 1 }], [2.5, 0.55, 'h', { b: 1 }]] }); }

SITO.teoria('analisi', 'b5', {
'l28': { filo: 'L’<b>o piccolo</b> è un modo ordinato di dire «questo pezzo è trascurabile rispetto a quello». Non è un numero e non è una funzione precisa: è un’etichetta. Se ti ricordi che è un’etichetta, tutte le sue regole strane diventano ovvie.' },
'l29': { filo: 'I limiti notevoli si riscrivono come uguaglianze: sen x = x + o(x). Così li puoi <b>sommare</b>, cosa che con i limiti a pezzi non si può fare. È il metodo che userai per quasi tutti i limiti del compito.' },
'l30': { filo: 'Tre applicazioni degli sviluppi: denominatori che si annullano al second’ordine, successioni, limiti con un parametro. In tutte e tre la domanda è la stessa: <b>chi comanda</b> sopra, e chi comanda sotto?' },
'l31': { filo: 'La derivata è una pendenza. La stessa cosa si dice in due modi: come limite del rapporto incrementale, oppure come «vicino a x₀ la funzione è una retta, più un errore o(h)». Il secondo modo è quello che rende facili le dimostrazioni della lezione dopo.' },

'l28-1': { domanda: 'Come si scrive in modo preciso che un pezzo è trascurabile rispetto a un altro?', pezzi: [
 ['p', 'Con x = 0,01 hai x² = 0,0001: un centesimo di x. Con x = 0,001 è un millesimo. Più ti avvicini a 0, più x² diventa niente <b>in confronto a x</b>. Vanno a 0 tutti e due, ma x² ci va molto più in fretta. Si scrive x² = o(x) e si legge «x² è o piccolo di x».'],
 ['f', 'f = o(g) per x → x₀ &nbsp; se &nbsp; f(x) = g(x)·ω(x) &nbsp; con &nbsp; ω(x) → 0', [['ω', 'la frazione di g che f rappresenta: deve sparire'], ['x₀', 'un numero oppure ±∞: va sempre detto'], ['versione comoda', 'se g ≠ 0 vicino a x₀, equivale a f/g → 0']]],
 ['p', 'La versione con ω è quella ufficiale perché non divide per g. Negli esercizi usi quasi sempre il rapporto: <b>f = o(g) se f/g → 0</b>.'],
 ['fig', figO(), 'In 0,5 la curva x² vale la metà della retta. In 0,2 vale un quinto. In 0,01 varrà un centesimo.'],
 ['h', 'Gli esempi della lezione'],
 ['tab', ['affermazione', 'per', 'verifica'], [['x² = o(x)', 'x → 0', 'x²/x = x → 0'], ['sen²x = o(x)', 'x → 0', '(sen x/x)·sen x → 1·0 = 0'], ['1/x = o(1/x²)', 'x → 0', '(1/x)/(1/x²) = x → 0'], ['log x = o(x)', 'x → +∞', '(log x)/x → 0']]],
 ['p', 'Guarda le ultime due: lì f e g <b>non</b> vanno a 0, vanno all’infinito. Va bene lo stesso. La definizione parla solo del rapporto. «o piccolo» non vuol dire «piccolo», vuol dire «più piccolo di g».'],
 ['h', 'Il punto conta'],
 ['p', 'Per x → 0 vale x² = o(x). Per x → +∞ è il contrario: x = o(x²), perché x/x² = 1/x → 0. Un o piccolo senza il «per x → …» non dice niente.'],
 ['es', 'due verifiche (costruito)', 'Per x → 0: x·(1 − cos x) è o(x²)? E x + x² è o(x)?', ['x(1 − cos x)/x² = (1 − cos x)/x → 0. Sì.', '(x + x²)/x = 1 + x → 1, che non è 0. No.'], 'Sì la prima, no la seconda: x + x² è grande quanto x.'],
 ['err', 'Leggere «f = o(g)» come un’uguaglianza fra due oggetti. È un’abbreviazione di «f è <b>una delle</b> funzioni trascurabili rispetto a g». Infatti x² = o(x) e x³ = o(x), ma x² ≠ x³. E o(x) = x² scritto al rovescio non si usa.'],
 ['idea', 'Il simbolo f ~ g («f/g → 1») e l’O grande a lezione sono soltanto nominati, con l’avviso che ~ nei limiti è molto pericoloso. Il perché lo vedi con i numeri nell’ultima pagina di questo blocco.'],
 ['ricorda', ['La definizione con ω.', 'La versione con il rapporto e quando si può usare.', 'Un esempio in cui f e g vanno all’infinito.', 'Che cosa cambia fra x → 0 e x → +∞.', 'Perché l’uguale in f = o(g) non è un vero uguale.']],
 ['prova', [['x³ = o(x²) per x → 0?', 'Sì: il rapporto è x → 0.'], ['2x = o(x) per x → 0?', 'No: il rapporto è 2.'], ['Che cosa vuol dire f = o(1)?', 'f/1 → 0, cioè f → 0.']]]
] },

'l28-2': { domanda: 'Che operazioni posso fare con gli o piccolo senza sbagliare?', pezzi: [
 ['p', 'Ragiona con le etichette. Se due pezzi sono trascurabili rispetto a x, anche la loro somma lo è. E la differenza? È ancora «qualcosa di trascurabile», ma non è zero, perché i due pezzi possono essere diversi. Da qui viene tutto.'],
 ['tab', ['regola (stesso x₀)', 'perché'], [['o(g) + o(g) = o(g)', 'gω₁ + gω₂ = g(ω₁ + ω₂)'], ['o(g) − o(g) = o(g), <b>non 0</b>', 'ω₁ − ω₂ → 0, ma ω₁ e ω₂ sono diverse'], ['a·o(g) = o(g)', 'un numero fisso non cambia niente'], ['o(g)·o(g) = o(g²)', 'gω₁·gω₂ = g²·(ω₁ω₂)'], ['g^α·o(g) = o(g^{α+1})', 'la potenza davanti entra dentro'], ['o(g)/o(g) = ?', 'non si può dire']]],
 ['p', 'Ultima riga: x³ e x² sono tutti e due o(x) per x → 0. Ma x³/x² → 0, mentre x²/x³ = 1/x non ha limite. Quindi un quoziente di o piccoli può fare qualunque cosa.'],
 ['p', 'Il segno davanti a un o piccolo si perde: −o(x) è o(x). Scrivere «+ o(x)» è sempre sufficiente.'],
 ['h', 'Le scatole'],
 ['p', 'Per x → 0, chi è trascurabile rispetto a x⁴ lo è ancora di più rispetto a x³, che è più grande. Quindi <b>o(x⁴) ⇒ o(x³)</b>. Il contrario è falso: x⁴ stesso è o(x³), ma non è o(x⁴).'],
 ['fig', figScatole(), 'Per x → 0. Più l’esponente è alto, più la scatola è piccola e più l’informazione è precisa.'],
 ['p', 'Per x → +∞ le scatole si rovesciano: lì x⁴ è il più grande, quindi o(x³) ⇒ o(x⁴) e non viceversa.'],
 ['passi', 'un’espressione della lezione: o(x³) + (o(x))⁴ − o(x)·o(x²), per x → 0', [['(o(x))⁴ = o(x⁴)', 'quattro etichette moltiplicate'], ['o(x)·o(x²) = o(x³)', 'gli esponenti si sommano'], ['o(x³) + o(x⁴) + o(x³)', 'il segno meno si è perso'], ['= o(x³)', 'o(x⁴) sta nella scatola di o(x³): vince la scatola più grande']]],
 ['es', 'semplifica (costruito)', 'Per x → 0: x·o(x²) + 5·o(x⁴) + (o(x))².', ['x·o(x²) = o(x³). 5·o(x⁴) = o(x⁴). (o(x))² = o(x²).', 'La scatola più grande è o(x²).'], 'o(x²). Un solo pezzo impreciso rovina la precisione di tutti gli altri.'],
 ['err', 'Semplificare o(x) − o(x) = 0, oppure o(x)/o(x) = 1. Sono i due errori da compito. Con le funzioni vere: x² − x³ non è 0, x²/x³ non è 1.'],
 ['idea', 'Nel dubbio sostituisci ogni o(x) con una funzione concreta diversa, x² per uno e x³ per l’altro. Se la regola che stai per usare cade, non era una regola.'],
 ['ricorda', ['Somma, differenza, prodotto.', 'Perché o − o non è 0.', 'Perché o/o non si sa.', 'Quale implicazione vale fra o(x³) e o(x⁴) per x → 0.', 'Che cosa cambia per x → +∞.']],
 ['prova', [['x²·o(x) per x → 0?', 'o(x³).'], ['o(x²) + o(x⁵) per x → 0?', 'o(x²).'], ['o(x²) + o(x⁵) per x → +∞?', 'o(x⁵).']]]
] },

'l29-1': { domanda: 'Come si trasforma un limite notevole in un’uguaglianza che posso usare nei conti?', pezzi: [
 ['p', 'Sai che (sen x)/x → 1. Quindi (sen x)/x − 1 → 0, cioè (sen x − x)/x → 0. Ma questa è la definizione di o piccolo: sen x − x = o(x). Porti x di là e hai <b>sen x = x + o(x)</b>. Stessa informazione del limite notevole, scritta in una forma che si può sommare e moltiplicare.'],
 ['tab', ['per x → 0', 'viene da'], [['sen x = x + o(x)', '(sen x)/x → 1'], ['tg x = x + o(x)', '(tg x)/x → 1'], ['arctg x = x + o(x)', '(arctg x)/x → 1'], ['log(1 + x) = x + o(x)', 'log(1 + x)/x → 1'], ['e^x = 1 + x + o(x)', '(e^x − 1)/x → 1'], ['cos x = 1 − x²/2 + o(x²)', '(1 − cos x)/x² → 1/2'], ['(1 + x)^α = 1 + αx + o(x)', 'ln e exp insieme']]],
 ['fig', figBase(), 'Il pezzo prima dell’o piccolo è una curva semplice (retta o parabola) che vicino a 0 si appoggia alla funzione.'],
 ['p', 'Il coseno è l’unico della tabella con un <b>o(x²)</b>: è più preciso, perché il suo primo termine utile è già di secondo grado. Vale anche cos x = 1 + o(x), vero ma più povero.'],
 ['passi', 'la potenza: perché (1 + x)^α = 1 + αx + o(x)', [['(1 + x)^α = e^{α·log(1 + x)}', 'forma esponenziale, 1 + x > 0 vicino a 0'], ['(e^{y} − 1)/x, con y = α·log(1 + x) → 0', 'scrivo il rapporto che mi interessa'], ['= ((e^{y} − 1)/y)·(α·log(1 + x)/x)', 'moltiplico e divido per y (α ≠ 0)'], ['→ 1·α = α', 'due limiti notevoli'], ['(1 + x)^α − 1 − αx = o(x)', 'è la stessa frase scritta con l’o']]],
 ['h', 'Al posto di x può esserci altro'],
 ['p', 'Gli sviluppi valgono con qualunque cosa che tende a 0. sen(3x) = 3x + o(3x) = 3x + o(x). log(1 + x²) = x² + o(x²). Il controllo da fare ogni volta è: <b>l’argomento tende a 0?</b> Se x → +∞, sen x non ha nessuno sviluppo di questo tipo.'],
 ['es', 'tre sviluppi (costruito)', 'Per x → 0 scrivi √(1 + 6x), e^{−2x}, 1/(1 + x).', ['√(1 + 6x) = (1 + 6x)^{1/2} = 1 + 3x + o(x).', 'e^{−2x} = 1 − 2x + o(x).', '1/(1 + x) = (1 + x)^{−1} = 1 − x + o(x).'], 'Con x = 0,01: 1,0296 contro 1,03; 0,9802 contro 0,98; 0,9901 contro 0,99.'],
 ['err', 'Scrivere cos x = 1 − x²/2 e basta, perdendo l’o piccolo. Senza o(x²) l’uguaglianza è falsa, e soprattutto non ti accorgi più di quanto è precisa.'],
 ['idea', 'Impara tre famiglie: quelli che valgono x (sen, tg, arctg, log(1 + x), e anche arcsen), quelli che partono da 1 (e^x, cos x, (1 + x)^α), e l’unico al secondo ordine (cos x).'],
 ['ricorda', ['I sette sviluppi, a memoria.', 'Il passaggio da limite notevole a sviluppo.', 'Perché il coseno ha o(x²).', 'La condizione sull’argomento.', 'La dimostrazione per (1 + x)^α.']],
 ['prova', [['tg(5x) per x → 0?', '5x + o(x).'], ['∛(1 + x) per x → 0?', '1 + x/3 + o(x).'], ['log x per x → 1?', 'Con x = 1 + t: t + o(t), cioè (x − 1) + o(x − 1).']]]
] },

'l29-2': { domanda: 'Ho una somma sopra e un prodotto sotto: come risolvo il limite senza perdermi?', pezzi: [
 ['p', 'Tre mosse, sempre le stesse. <b>Uno:</b> sostituisci ogni funzione con il suo sviluppo. <b>Due:</b> somma e butta nell’o piccolo tutto ciò che è trascurabile. <b>Tre:</b> raccogli sopra e sotto il termine che comanda.'],
 ['passi', '(tg x + e^x − cos x)/(x·sen x) per x → 0⁺', [['tg x = x + o(x), e^x = 1 + x + o(x), cos x = 1 + o(x)', 'basta la precisione o(x)'], ['sopra: x + 1 + x − 1 + o(x) = 2x + o(x)', 'gli 1 si cancellano, gli o si sommano'], ['sotto: x·(x + o(x)) = x² + o(x²)', 'x·o(x) = o(x²)'], ['x(2 + o(x)/x) / (x²(1 + o(x²)/x²))', 'raccolgo'], ['= (1/x)·(2 + …)/(1 + …) → +∞', 'le parti con i puntini tendono a 0 e x → 0⁺']]],
 ['fig', figDue(), 'Vicino a 0 la funzione si comporta come 2/x, il rapporto dei due termini che comandano.'],
 ['p', 'Per x → 0⁻ verrebbe −∞: quindi il limite per x → 0 non esiste.'],
 ['h', 'L’o piccolo mangia'],
 ['p', 'Con cos x = 1 − x²/2 + o(x²) sopra avresti 2x + x²/2 + o(x). Il termine x²/2 però è già dentro o(x). Tenerlo scritto dà l’illusione di una precisione che non hai. La forma pulita è <b>2x + o(x)</b>: davanti all’o piccolo restano solo termini che lui non può mangiare.'],
 ['p', 'Altri due risultati della lezione. (e^{x²} + tg x − 1)/(x^{100} + log(1 + x)) → 1: sopra x² finisce in o(x), sotto x^{100} anche, resta x/x. E sen⁴x = (x + o(x))⁴ = x⁴ + o(x⁴): tutti gli altri prodotti contengono almeno un o.'],
 ['es', 'il limite lungo della lezione', '(arctg(2x + x^{10} + sen⁴x) − e^x + cos x + tg(7x + x^{10}))/(x + log(1 + 10x + x³)) per x → 0.', ['arctg(2x + …) = 2x + o(x): tutto il resto dell’argomento è o(x).', '−e^x = −1 − x + o(x). cos x = 1 + o(x). tg(…) = 7x + o(x).', 'Sopra: 2x − 1 − x + 1 + 7x + o(x) = 8x + o(x).', 'Sotto: x + 10x + o(x) = 11x + o(x).'], '8/11. Fa paura solo finché non butti via quello che non conta.'],
 ['err', 'Scrivere (x + o(x))/(x + o(x)) = 1. I due o(x) sono diversi: il quoziente <b>tende</b> a 1, non è 1. Per esempio sen x/tg x = cos x, che vale 1 solo in 0.'],
 ['idea', 'Quanta precisione serve? Guarda il primo termine che <b>sopravvive</b>. Se le x si cancellano tutte e resti con solo o(x), ti sei fermato troppo presto e serve uno sviluppo più lungo.'],
 ['ricorda', ['Le tre mosse.', 'Perché 2x + x²/2 + o(x) non è scritto bene.', 'Lo sviluppo di sen⁴x.', 'Come si raccoglie con l’o piccolo.', 'La differenza fra «è 1» e «tende a 1».']],
 ['prova', [['(sen(3x + x²) + arctg x³)/(x + tg 2x) per x → 0?', '3x/3x: 1.'], ['(e^{2x} − cos x)/sen x per x → 0?', '2.'], ['(sen x − tg x)/x³: basta lo sviluppo base?', 'No: sopra resta solo o(x).']]]
] },

'l30-1': { domanda: 'Che cosa succede se sotto resta soltanto un o piccolo?', pezzi: [
 ['p', 'Succede che non sai più per che cosa stai dividendo. o(x) può essere x², x³, o anche la funzione zero. Dividere per un oggetto sconosciuto che va a 0 non dà nessuna informazione. La regola della lezione è secca: <b>al denominatore mai lasciare solo un o piccolo</b>.'],
 ['p', 'Il caso tipico è 1 − cos x. Con lo sviluppo povero cos x = 1 + o(x) ottieni 1 − cos x = o(x): vero, e inutile. Devi passare a quello preciso.'],
 ['f', '1 − cos x = x²/2 + o(x²)', [['x²/2', 'il termine che comanda: adesso si vede'], ['o(x²)', 'l’errore, più piccolo di quello che hai scritto']]],
 ['passi', '(x² + sen²(x + x⁴))/(1 − cos x) per x → 0', [['sotto: x²/2 + o(x²)', 'quindi sopra serve precisione o(x²)'], ['sen(x + x⁴) = x + o(x)', 'x⁴ è o(x)'], ['sen²(…) = (x + o(x))² = x² + o(x²)', '2x·o(x) e (o(x))² sono o(x²)'], ['sopra: 2x² + o(x²)', 'somma'], ['x²(2 + …)/(x²(1/2 + …)) → 4', 'raccolgo x² sopra e sotto']]],
 ['fig', figQuattro(), 'Il conto a mano e il grafico dicono la stessa cosa: 4.'],
 ['h', 'Decidi la precisione guardando il denominatore'],
 ['p', 'Il primo sguardo va <b>sotto</b>. Se sotto comanda x², sopra devi arrivare a o(x²). Se sotto comanda x, basta o(x). Lavorare con più precisione del necessario non è un errore, solo fatica.'],
 ['p', 'E se sopra la precisione base non basta? Per esempio (sen x − x)/x²: con sen x = x + o(x) sopra resta o(x), e o(x)/x² non si sa. Servono gli sviluppi di Taylor, che arrivano più avanti nel corso, oppure De L’Hôpital, che trovi in fondo a questo blocco.'],
 ['es', 'stessa struttura (costruito)', '(log(1 + 3x²) + x·sen x)/(1 − cos 2x) per x → 0.', ['Sotto: 1 − cos 2x = (2x)²/2 + o(x²) = 2x² + o(x²).', 'log(1 + 3x²) = 3x² + o(x²).', 'x·sen x = x² + o(x²).', 'Quindi (4x² + o(x²))/(2x² + o(x²)).'], '2.'],
 ['err', 'Sviluppare il quadrato dimenticando il doppio prodotto: (x + o(x))² = x² + <b>2x·o(x)</b> + (o(x))². Qui finisce tutto in o(x²) e il risultato non cambia, ma devi sapere perché. Se invece scrivi x² + o(x), hai buttato via la precisione che ti serviva.'],
 ['idea', 'Se arrivi a qualcosa come o(x)/x² o x/o(x), non è «il limite non esiste». È «il mio sviluppo è troppo corto». Torna indietro e allungalo.'],
 ['ricorda', ['Perché o(x) da solo al denominatore non va bene.', 'Lo sviluppo giusto di 1 − cos x.', 'Come il denominatore decide la precisione.', 'Il quadrato di x + o(x).', 'Che cosa significa trovarsi con o(x)/x².']],
 ['prova', [['x²/(1 − cos x) per x → 0?', '2.'], ['sen²x/(1 − cos x) per x → 0?', '2.'], ['1 − cos(x²) comanda come?', 'x⁴/2.']]]
] },

'l30-2': { domanda: 'Posso usare gli sviluppi anche con n che va a +∞?', pezzi: [
 ['p', 'Sì, a una condizione: quello che sta <b>dentro</b> la funzione deve tendere a 0. n va a +∞, ma 1/n va a 0, quindi sen(1/n) = 1/n + o(1/n) è lecito. È il cambio di variabile delle lezioni scorse, scritto in fretta.'],
 ['f', 'a_n → 0 &nbsp; ⇒ &nbsp; arctg a_n = a_n + o(a_n)', [['a_n', 'l’argomento: la prima cosa da controllare'], ['vale anche per', 'sen, tg, log(1 + a_n), e^{a_n} − 1, …']]],
 ['h', 'Tre arcotangenti quasi uguali'],
 ['tab', ['successione', 'argomento', 'che cosa fai', 'limite'], [['n·arctg(1/n)', '→ 0', 'sviluppo: n(1/n + o(1/n))', '1'], ['n·arctg(n/(n + 1))', '→ 1', 'niente sviluppo: arctg 1 = π/4', '+∞'], ['n·arctg(n/(n² + 1))', '→ 0', 'n·n/(n² + 1)·(1 + …)', '1']]],
 ['fig', figSucc(), 'Si scrivono quasi uguali, ma quello che conta è dove va l’argomento.'],
 ['p', 'Nella seconda riga l’argomento va a 1, non a 0. arctg è continua, quindi arctg(n/(n + 1)) → π/4, un numero positivo. Moltiplicato per n va a +∞. Usare lì arctg y = y + o(y) darebbe un conto senza senso.'],
 ['passi', 'n(ⁿ√n − 1), della lezione', [['ⁿ√n = e^{(log n)/n}', 'forma esponenziale'], ['(log n)/n → 0', 'gerarchia: lo sviluppo è lecito'], ['ⁿ√n − 1 = (log n)/n + o((log n)/n)', 'e^{y} − 1 = y + o(y)'], ['n(ⁿ√n − 1) = log n·(1 + …) → +∞', 'n si semplifica, resta il logaritmo']]],
 ['p', 'Interessante: ⁿ√n − 1 va a 0, ma <b>più lentamente</b> di 1/n. Per questo il prodotto con n esplode, piano, come log n: con n = 1000 vale circa 6,93 e log 1000 è circa 6,91.'],
 ['h', 'Quando il seno non si tocca'],
 ['p', '(1/n)·sen n: l’argomento del seno è n, che va a +∞. Nessuno sviluppo. È «qualcosa che va a 0 per una quantità limitata», quindi fa 0.'],
 ['es', 'con la radice (costruito)', '√n·(√(n + 4) − √n).', ['√(n + 4) = √n·√(1 + 4/n), e 4/n → 0.', '√(1 + 4/n) = 1 + 2/n + o(1/n).', '√n·√n·(2/n + o(1/n)) = 2 + n·o(1/n).', 'n·o(1/n) = o(1) → 0.'], '2. Lo stesso di quando razionalizzi, ma in due righe.'],
 ['err', 'Applicare lo sviluppo perché «c’è scritto arctg» o «c’è scritto sen», senza guardare l’argomento. Prima di ogni sviluppo la domanda è: quello che c’è dentro tende a 0?'],
 ['idea', 'o(1/n) moltiplicato per n diventa o(1), cioè «qualcosa che tende a 0». Moltiplicato per n² diventa o(n), che può fare qualunque cosa: segno che serviva più precisione.'],
 ['ricorda', ['La condizione per usare uno sviluppo.', 'Le tre arcotangenti e i loro limiti.', 'n(ⁿ√n − 1) e il perché.', '(1/n)·sen n.', 'Che cosa diventa n·o(1/n).']],
 ['prova', [['n·sen(2/n)?', '2.'], ['n·tg(1/n²)?', '0: è 1/n + o(1/n).'], ['n·sen(πn/(n + 1))?', 'L’argomento va a π. sen(π − π/(n + 1)) = sen(π/(n + 1)), quindi π.']]]
] },

'l30-3': { domanda: 'Se nel limite c’è una lettera a, come faccio a dare una risposta per tutti i valori?', pezzi: [
 ['p', 'Il parametro è una manopola. Girandola cambia chi comanda, e di solito c’è un valore preciso in cui il comando passa di mano. Il lavoro è: trovare quel valore, e dire che cosa succede <b>prima, lì e dopo</b>.'],
 ['p', 'Il più semplice: aⁿ/n con a ≥ 0. Se a > 1 l’esponenziale batte n: +∞. Se 0 ≤ a ≤ 1 sopra è al massimo 1 e sotto va a +∞: 0. Il valore a = 1 sta con il secondo gruppo.'],
 ['passi', '(2n^a − n³)/(n³ + n⁴ + 10) al variare di a', [['sotto comanda n⁴: n⁴(1 + …)', 'non dipende da a'], ['a > 3: sopra comanda 2n^a', 'n³ è trascurabile'], ['frazione = 2n^{a−4}·(1 + …)/(1 + …)', 'raccolgo'], ['a > 4: +∞. a = 4: 2. 3 < a < 4: 0', 'guardo l’esponente a − 4'], ['a ≤ 3: sopra è al massimo dell’ordine di n³', 'n³/n⁴ → 0, quindi 0']]],
 ['fig', figParam(), 'La risposta completa è un disegno così: nessun valore di a resta fuori.'],
 ['p', 'Il caso a ≤ 3 va trattato <b>a parte</b> perché cambia il termine che comanda sopra, anche se il risultato è di nuovo 0. Per a = 3 sopra hai 2n³ − n³ = n³.'],
 ['h', 'Con uno sviluppo in mezzo'],
 ['p', 'n^a·sen(n/(n⁴ + n + 1)). L’argomento va a 0 come 1/n³, quindi il seno vale 1/n³·(1 + …) e tutto diventa n^{a−3}·(1 + …). Risposta: +∞ per a > 3, 1 per a = 3, 0 per a < 3.'],
 ['es', 'trova il valore critico (costruito)', 'n^a·(1 − cos(2/n)) al variare di a ∈ ℝ.', ['2/n → 0: 1 − cos(2/n) = (2/n)²/2 + o(1/n²) = 2/n² + o(1/n²).', 'Il prodotto è n^{a−2}·(2 + …).', 'Pareggio per a = 2.'], '+∞ per a > 2, 2 per a = 2, 0 per a < 2.'],
 ['err', 'Provare con a = 1, a = 5, a = 10 e scrivere la risposta. Tre esempi non dicono dove sta il gradino, né che cosa succede <b>sul</b> gradino. Nel compito la prof vuole la discussione, e il caso di pareggio è quello che vale i punti.'],
 ['idea', 'Il metodo in una riga: raccogli finché tutto diventa n^{(qualcosa con a)}·(numero + …). Poi studia il segno di quel qualcosa. Zero è il caso speciale.'],
 ['ricorda', ['Le tre zone da discutere.', 'Il risultato di aⁿ/n per a ≥ 0.', 'Perché nel primo esempio a ≤ 3 è a parte.', 'Come si riduce tutto a una potenza di n.', 'Perché provare alcuni valori non basta.']],
 ['prova', [['(n^a + 1)/n² per a > 0?', '+∞ se a > 2, 1 se a = 2, 0 se a < 2.'], ['aⁿ/n² per a = 1?', '0.'], ['n^a·log(1 + 5/n): valore critico e limite lì?', 'a = 1, limite 5.']]]
] },

'l31-1': { domanda: 'Come si misura la pendenza di una curva in un punto solo?', pezzi: [
 ['p', 'La pendenza fra <b>due</b> punti la sai calcolare: quanto sali diviso quanto avanzi. In un punto solo faresti 0/0. Allora prendi un secondo punto vicino, calcoli la pendenza, e lo avvicini. Se le pendenze si assestano su un numero, quel numero è la derivata.'],
 ['f', 'f′(x₀) = limite per h → 0 di &nbsp; (f(x₀ + h) − f(x₀))/h', [['h', 'lo spostamento, positivo o negativo, mai 0'], ['frazione', 'il <b>rapporto incrementale</b>'], ['condizione', 'il limite deve esistere ed essere <b>finito</b>']]],
 ['p', 'È identico scrivere (f(x) − f(x₀))/(x − x₀) per x → x₀: basta porre x = x₀ + h. Si usa la versione più comoda.'],
 ['p', 'Esempio veloce con f(x) = x² in 3: ((3 + h)² − 9)/h = (6h + h²)/h = 6 + h → 6.'],
 ['h', 'Due modi di non essere derivabile'],
 ['fig', figAng(), 'A sinistra uno spigolo: due pendenze diverse. A destra la curva in 0 è verticale: pendenza infinita.'],
 ['tab', ['funzione in 0', 'rapporto incrementale', 'esito'], [['|x|', '|h|/h: 1 a destra, −1 a sinistra', 'il limite non esiste'], ['∛x', '∛h/h = 1/∛(h²) → +∞', 'il limite esiste ma è infinito']]],
 ['p', 'Tutte e due <b>non</b> sono derivabili in 0. Per ∛x si può dire che la tangente è verticale, ma «derivata +∞» non vuol dire derivabile.'],
 ['h', 'Derivata destra e sinistra'],
 ['p', 'Sono i limiti del rapporto incrementale per h → 0⁺ e h → 0⁻. f è derivabile in x₀ se esistono finite tutte e due e sono <b>uguali</b>. Servono soprattutto con i valori assoluti e con le funzioni definite a pezzi.'],
 ['es', 'a pezzi (costruito)', 'f(x) = x² + x per x ≤ 0, f(x) = sen x per x > 0. È derivabile in 0?', ['f(0) = 0.', 'Da sinistra: (h² + h)/h = h + 1 → 1.', 'Da destra: (sen h)/h → 1.'], 'Sì, f′(0) = 1.'],
 ['err', 'Con una funzione a pezzi derivare i due pezzi e confrontarli senza controllare la <b>continuità</b>. Se f(x) = x per x ≤ 0 e f(x) = x + 1 per x > 0, i due pezzi hanno derivata 1, ma in 0 c’è un salto. Il rapporto da destra è (h + 1)/h → +∞: non derivabile.'],
 ['idea', 'A lezione qui compare anche f ~ g (f = g·ω con ω → 1), con il consiglio di non usarla per i limiti. Prendilo alla lettera: l’o piccolo fa le stesse cose e ti avverte quando la precisione non basta.'],
 ['ricorda', ['La definizione con h e quella con x.', 'La parola «finito».', '|x| e ∛x: che cosa va storto in ciascuna.', 'La condizione con destra e sinistra.', 'Il controllo da fare prima, per le funzioni a pezzi.']],
 ['prova', [['x·|x| in 0?', 'Rapporto |h| → 0: derivabile, f′(0) = 0.'], ['√x in 0?', '1/√h → +∞ da destra: non derivabile.'], ['f(x) = 5: rapporto incrementale?', '0/h = 0: derivata 0.']]]
] },

'l31-2': { domanda: 'Che cos’è davvero la retta tangente?', pezzi: [
 ['p', 'La vecchia idea «tocca la curva in un punto solo» funziona per il cerchio, ma non in generale: la tangente a sen x nel punto più alto la tocca infinite volte. La definizione giusta è un limite di <b>secanti</b>.'],
 ['fig', figTan(), 'Q scivola lungo la curva verso P. La secante ruota e si assesta sulla tangente.'],
 ['p', 'La secante passa per P = (x₀, f(x₀)) e Q = (x₀ + h, f(x₀ + h)). La sua pendenza è la salita diviso l’avanzamento, cioè proprio il rapporto incrementale. Per h → 0 diventa f′(x₀). Quindi la tangente è la retta che passa per P con pendenza f′(x₀).'],
 ['f', 'y = f(x₀) + f′(x₀)·(x − x₀)', [['f(x₀)', 'altezza da cui parti'], ['f′(x₀)', 'pendenza'], ['x − x₀', 'quanto ti sei spostato da x₀']]],
 ['p', 'Leggila come un’istruzione: parti dall’altezza giusta, poi sali di f′(x₀) per ogni passo. Se metti x = x₀ il secondo pezzo si annulla e trovi f(x₀): la retta passa per P.'],
 ['es', 'tangente a √x (costruito)', 'Tangente al grafico di √x nel punto con x₀ = 4.', ['f(4) = 2.', 'f′(x) = 1/(2√x), quindi f′(4) = 1/4.', 'y = 2 + (x − 4)/4.'], 'y = x/4 + 1. Serve anche a stimare: √4,1 è circa 2,025; il valore vero è 2,0248.'],
 ['h', 'Tangenti con una condizione'],
 ['p', 'Spesso x₀ non è dato: «tangente orizzontale», «passa per l’origine», «parallela a…». Allora scrivi la tangente con x₀ <b>lettera</b> e imponi la condizione.'],
 ['passi', 'tangenti a x² che passano per (0, −4) (costruito)', [['y = x₀² + 2x₀(x − x₀)', 'tangente nel punto generico'], ['−4 = x₀² + 2x₀(0 − x₀) = −x₀²', 'impongo il passaggio per (0, −4)'], ['x₀ = 2 oppure x₀ = −2', 'due soluzioni'], ['y = 4x − 4 e y = −4x − 4', 'sostituisco']]],
 ['err', 'Usare f′(x) al posto di f′(x₀) nella formula. y = x² + 2x(x − 1) non è una retta. La derivata va calcolata <b>nel punto</b>, e deve uscire un numero.'],
 ['idea', 'Tangente orizzontale vuol dire f′(x₀) = 0. Parallela alla retta y = mx + q vuol dire f′(x₀) = m. Perpendicolare, con m ≠ 0, vuol dire f′(x₀) = −1/m.'],
 ['ricorda', ['La definizione come limite di secanti.', 'La pendenza della secante.', 'L’equazione della tangente, detta a parole.', 'Il metodo quando x₀ è incognito.', 'Perché «tocca in un punto solo» è una cattiva definizione.']],
 ['prova', [['Tangente a x³ in x₀ = 1?', 'y = 1 + 3(x − 1) = 3x − 2.'], ['Tangente a cos x in 0?', 'y = 1.'], ['Tangente a e^x parallela a y = x?', 'e^{x₀} = 1, x₀ = 0: y = 1 + x.']]]
] },

'l31-3': { domanda: 'Perché dire «derivabile» è come dire «quasi una retta»?', pezzi: [
 ['p', 'Metti una lente su una curva liscia: più ingrandisci, più sembra dritta. Uno spigolo invece resta spigolo a qualunque ingrandimento. <b>Differenziabile</b> è la parola per la prima situazione: vicino a x₀ la funzione è una retta più un errore trascurabile rispetto allo spostamento.'],
 ['f', 'f(x₀ + h) = f(x₀) + α·h + o(h) &nbsp; per h → 0', [['α', 'un numero che non dipende da h'], ['α·h', 'variazione lungo la retta'], ['o(h)', 'l’errore: diviso h tende a 0']]],
 ['fig', figErr(), 'Lo spostamento verticale si divide in due: la parte sulla tangente (verde) e l’errore (rosso).'],
 ['passi', 'differenziabile ⇔ derivabile, e α = f′(x₀)', [['(⇒) (f(x₀ + h) − f(x₀))/h = α + o(h)/h', 'porto f(x₀) a sinistra e divido per h'], ['→ α', 'o(h)/h → 0: la derivata esiste e vale α'], ['(⇐) chiamo ω(h) = (f(x₀ + h) − f(x₀))/h − f′(x₀)', 'se f è derivabile, ω(h) → 0'], ['f(x₀ + h) = f(x₀) + f′(x₀)·h + h·ω(h)', 'moltiplico per h e riordino'], ['h·ω(h) = o(h)', 'è la definizione di o piccolo']]],
 ['p', 'In una variabile le due parole sono quindi equivalenti. Si tengono distinte perché con più variabili non lo saranno più.'],
 ['p', 'Attento: che l’errore tenda a 0 non basta. Per <b>qualunque</b> retta che passa per P l’errore tende a 0, se f è continua. Solo con la tangente l’errore va a 0 più in fretta di h.'],
 ['h', 'Derivabile ⇒ continua'],
 ['p', 'Con la formula è una riga: se h → 0, allora α·h → 0 e o(h) → 0, quindi f(x₀ + h) → f(x₀). Questa è la definizione di continuità in x₀. Il contrario è falso: |x| in 0 è continua, ma ha lo spigolo.'],
 ['es', 'leggere la derivata da uno sviluppo (costruito)', 'Sai che f(3 + h) = 7 − 2h + h² per h vicino a 0. Quanto valgono f(3), f′(3)? E l’errore se usi la tangente con h = 0,1?', ['f(3) = 7, con h = 0.', 'h² = o(h), quindi α = −2.', 'Tangente: 7 − 0,2 = 6,8. Vero: 6,81.'], 'f(3) = 7, f′(3) = −2, errore 0,01 = h².'],
 ['err', 'Usare «derivabile ⇒ continua» al rovescio. Quello che puoi usare è: <b>non continua ⇒ non derivabile</b>. Se trovi un salto hai finito, la derivata non c’è.'],
 ['idea', 'Tutti gli sviluppi base sono questa formula con x₀ = 0. e^x = 1 + x + o(x) dice f(0) = 1 e f′(0) = 1. sen x = x + o(x) dice f(0) = 0 e f′(0) = 1. Ne conoscevi già le derivate in 0.'],
 ['ricorda', ['La definizione di differenziabile.', 'Le due direzioni della dimostrazione.', 'Perché serve o(h) e non solo «errore che tende a 0».', 'Derivabile ⇒ continua, in una riga.', 'Il controesempio per il contrario.']],
 ['prova', [['f(2 + h) = 1 + 5h + o(h): tangente in 2?', 'y = 1 + 5(x − 2).'], ['f(h) = |h|: si può scrivere α·h + o(h)?', 'No: servirebbe α = 1 a destra e −1 a sinistra.'], ['(1 + x)^{10} in 0: derivata?', '10, dallo sviluppo.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
