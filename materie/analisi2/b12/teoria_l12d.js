/* Teoria del Blocco 12 (Analisi 1, 2° semestre) · lezioni 71-72 della prof.ssa Ghisi, anno 2025/26: per parti e per sostituzione. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function figParti() { var c = '<rect x="30" y="20" width="250" height="130" fill="none" stroke="' + C.mu + '"/>', p = 'M30 150 C110 145 200 110 280 20'; return T.svg(310, 185, 'Un rettangolo diviso in due da una curva: l’area totale è il prodotto, e i due pezzi sono i due integrali.', '<path d="' + p + ' L280 150 Z" fill="' + C.ok + '" fill-opacity="0.25"/><path d="' + p + ' L30 20 Z" fill="' + C.s + '" fill-opacity="0.25"/><path d="' + p + '" fill="none" stroke="' + C.p + '" stroke-width="3"/>' + c + s(60, 62, 'un integrale', { b: 1, c: C.s }) + s(180, 137, 'l’altro', { b: 1, c: C.ok }) + s(155, 174, 'tutto il rettangolo = il prodotto FG', { a: 'middle', g: 13 })); }
function figRit() { var b = function (x, y, w, t, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="34" rx="8" fill="' + c + '" fill-opacity="0.15" stroke="' + c + '"/>' + s(x + w / 2, y + 22, t, { a: 'middle', b: 1 }); }; return T.svg(320, 180, 'Dall’integrale I si passa per parti a un altro integrale, e di nuovo per parti a un termine noto meno c volte I.', b(20, 12, 100, 'I', C.p) + b(200, 12, 100, 'I₂', C.s) + b(60, 122, 200, 'noto − c·I', C.ok) + T.freccia(122, 29, 197, 29, C.mu) + T.freccia(250, 48, 205, 119, C.mu) + T.freccia(110, 119, 70, 49, C.d) + s(160, 20, 'parti', { a: 'middle', g: 13 }) + s(240, 92, 'parti', { g: 13 }) + s(80, 92, 'ricompare I', { a: 'end', g: 13, c: C.d })); }
function figLog() { return G({ h: 215, alt: 'Area sotto il logaritmo da 1 a e, uguale a 1.', x: [-0.5, 3.7], y: [-1.5, 1.7], tx: [[1, '1'], [M.E, 'e']], ty: [[1, '1']], aree: [{ f: M.log, da: 1, a: M.E, c: C.ok }], seg: [[M.E, 0, M.E, 1, C.mu, 1]], curve: [{ f: M.log, da: 0.23, a: 3.5, c: C.p }], testi: [[0.95, 0.95, 'area 1', { b: 1, c: C.ok }]] }); }
function figSost() { var A = function (x) { return 2 * x * M.exp(-x * x); }, W = 320, o = { h: 165, nx: 'x', x: [-0.25, 2.6], y: [-0.28, 1.15] }; return G(Object.assign({}, o, { h: 200, alt: 'L’area sotto 2x per e alla meno x² da 0 a 1,5.', tx: [[1.5, '1,5']], aree: [{ f: A, da: 0, a: 1.5, c: C.ok }], curve: [{ f: A, da: 0, a: 2.5, c: C.p }], testi: [[1.25, 0.95, 'in x: da 0 a 1,5', { b: 1, c: C.p }], [0.42, 0.25, 'area A', { b: 1, c: C.ok }]] })); }
function figSost2() { var B = function (y) { return M.exp(-y); }; return G({ h: 190, nx: 'y', alt: 'L’area sotto e alla meno y da 0 a 2,25: la stessa di prima.', x: [-0.35, 3.3], y: [-0.28, 1.25], tx: [[2.25, '2,25']], ty: [[1, '1']], aree: [{ f: B, da: 0, a: 2.25, c: C.ok }], curve: [{ f: B, da: 0, a: 3.1, c: C.s }], testi: [[1.1, 0.75, 'in y: da 0 a 2,25', { b: 1, c: C.s }], [0.25, 0.22, 'area A', { b: 1, c: C.ok }]] }); }
function figPot() { var f = function (x) { return M.pow(M.sin(x), 3); }; return G({ h: 200, alt: 'Seno al cubo da 0 a pi mezzi, area due terzi.', x: [-0.25, 3.6], y: [-0.3, 1.35], tx: [[M.PI / 2, 'π/2'], [M.PI, 'π']], ty: [[1, '1']], aree: [{ f: f, da: 0, a: M.PI / 2, c: C.ok }], curve: [{ f: M.sin, da: 0, a: M.PI, c: C.mu, tr: 1, w: 2 }, { f: f, da: 0, a: M.PI, c: C.p }], testi: [[0.93, 0.2, '2/3', { b: 1, c: C.ok }], [2.35, 0.95, 'sen x', { c: C.mu, b: 1 }]] }); }
function figTre() { var R = [['x³', 'y = x⁴', 'logaritmo', C.ok], ['x', 'y = x²', 'arcotangente', C.ok], ['x²', 'nessuna va', 'razionali', C.d]], h = s(165, 20, 'sopra a 1 + x⁴ c’è…', { a: 'middle', b: 1 }); R.forEach(function (r, i) { var y = 34 + i * 44; h += '<rect x="8" y="' + y + '" width="314" height="36" rx="8" fill="' + r[3] + '" fill-opacity="0.13" stroke="' + r[3] + '"/>' + s(34, y + 23, r[0], { b: 1 }) + s(92, y + 23, r[1]) + s(312, y + 23, r[2], { a: 'end', c: r[3], b: 1 }); }); return T.svg(330, 170, 'Tre integrali quasi uguali, tre strade diverse.', h); }

SITO.teoria('analisi2', 'b12', {
'l12d-1': { domanda: 'Come integri un prodotto, se il prodotto degli integrali non vale?', pezzi: [
 ['p', 'Dalla derivata del prodotto. (FG)′ ha <b>due</b> pezzi: se uno è difficile e l’altro facile, scambi il primo con il secondo.'],
 ['f', '∫_{a}^{b} f(x)G(x) dx = [F(x)G(x)]_{a}^{b} − ∫_{a}^{b} F(x)g(x) dx', [['F', 'primitiva di f: il fattore che <b>integri</b>'], ['g', 'derivata di G: il fattore che <b>derivi</b>'], ['ipotesi', 'f e g continue su [a, b]']]],
 ['passi', 'Da dove viene', [['(FG)′ = fG + Fg', 'regola del prodotto'], ['[FG]_{a}^{b} = ∫_{a}^{b} fG dx + ∫_{a}^{b} Fg dx', 'integro da a a b'], ['isolo ∫ fG', 'ed è la formula']]],
 ['fig', figParti(), 'Il prodotto è il rettangolo intero: se conosci un pezzo, conosci l’altro.'],
 ['p', 'La domanda giusta: <b>quale fattore migliora se lo derivo?</b> Un polinomio cala di grado, un logaritmo diventa una frazione. Un esponenziale o un seno restano come sono: quelli si integrano.'],
 ['tab', ['integrale', 'deriva', 'integra', 'quante volte'], [['P(x)·e^{ax}', 'P', 'e^{ax}', 'il grado di P'], ['P(x)·sen(ax), P(x)·cos(ax)', 'P', 'seno o coseno', 'il grado di P'], ['P(x)·log x', 'log x', 'P', 'una']]],
 ['es', 'una volta (costruito)', '∫_{0}^{1} x·e^{3x} dx.', ['Integro e^{3x}: F = e^{3x}/3. Derivo x: 1.', '[x·e^{3x}/3]_{0}^{1} − (1/3)∫_{0}^{1} e^{3x} dx.', 'e³/3 − (e³ − 1)/9.'], '(2e³ + 1)/9 ≈ 4,575.'],
 ['es', 'due volte (da lezione)', 'Una primitiva di x²·sen x.', ['−x²·cos x + 2∫ x·cos x dx.', '−x²·cos x + 2x·sen x − 2∫ sen x dx.'], '−x²·cos x + 2x·sen x + 2cos x. Derivala: torna.'],
 ['err', 'Scegliere al contrario. In ∫ x·e^x, se integri x ottieni x²/2·e^x e un integrale con x²: <b>peggio di prima</b>. Se succede, torna indietro e scambia.'],
 ['ricorda', ['La formula, con chi integri e chi derivi.', 'Da (FG)′.', 'Il criterio di scelta.', 'Quante volte con un polinomio.', 'Il controllo derivando.']],
 ['prova', [['∫ x·cos x dx?', 'x·sen x + cos x.'], ['∫ x·e^x dx?', '(x − 1)·e^x.'], ['Per x³·e^x quante volte?', 'Tre.']]]
] },

'l12d-2': { domanda: 'E se dopo due passaggi ritrovi l’integrale di partenza?', pezzi: [
 ['p', 'Sembra di aver girato a vuoto. Invece hai un’<b>equazione</b>: I = (qualcosa di noto) − c·I. La risolvi come se I fosse x. È il «grande ritorno».'],
 ['fig', figRit(), 'Se ricompare I con un coefficiente diverso da 1, hai vinto.'],
 ['passi', 'Il caso classico: I = ∫ sen² x dx', [['I = −sen x·cos x + ∫ cos² x dx', 'integro un seno, derivo l’altro'], ['= −sen x·cos x + ∫ (1 − sen² x) dx', 'cos² = 1 − sen²'], ['= −sen x·cos x + x − I', 'eccolo che torna'], ['2I = x − sen x·cos x', 'porto a sinistra']]],
 ['f', '∫ sen² x dx = (x − sen x·cos x)/2,    ∫ cos² x dx = (x + sen x·cos x)/2', [['altra via', 'sen² x = (1 − cos 2x)/2, che dà x/2 − sen(2x)/4: è la stessa funzione']]],
 ['p', 'Funziona con e^{ax}·sen(bx), e^{ax}·cos(bx) e con i prodotti di seni e coseni.'],
 ['es', 'esponenziale per coseno (costruito)', 'I = ∫ e^{2x}·cos x dx.', ['Integro sempre e^{2x}.', 'I = e^{2x}·cos x/2 + (1/2)∫ e^{2x}·sen x dx.', '∫ e^{2x}·sen x dx = e^{2x}·sen x/2 − I/2.', 'I = e^{2x}·cos x/2 + e^{2x}·sen x/4 − I/4, quindi (5/4)·I = e^{2x}(2cos x + sen x)/4.'], 'I = e^{2x}(2cos x + sen x)/5.'],
 ['es', 'con gli estremi (costruito)', '∫_{0}^{π/2} sen² x dx.', ['(π/2 − 0)/2 − 0.'], 'π/4: la media di sen² è 1/2.'],
 ['err', 'Cambiare ruolo a metà. Se prima integri l’esponenziale e poi il seno, il secondo passaggio <b>disfa</b> il primo e ottieni 0 = 0. Stesso ruolo in tutti e due i passaggi.'],
 ['ricorda', ['L’idea dell’equazione in I.', '∫ sen² x e ∫ cos² x.', 'Quando funziona.', 'Mai scambiare i ruoli.', 'La via con cos 2x.']],
 ['prova', [['∫ di cos² x da 0 a 2π?', 'π.'], ['∫ e^x·sen x dx?', 'e^x(sen x − cos x)/2.'], ['Se trovi I = noto + I?', 'Hai sbagliato i ruoli: non dice niente.']]]
] },

'l12d-3': { domanda: 'Come fai per parti se il fattore è uno solo?', pezzi: [
 ['p', 'Ne aggiungi uno invisibile: <b>1</b>. log x = 1·log x. Integri l’1, che dà x, e derivi il logaritmo, che dà 1/x. I due si semplificano.'],
 ['f', '∫ log x dx = x·log x − x', [['x', '> 0']]],
 ['f', '∫ arctg x dx = x·arctg x − log(1 + x²)/2', [['perché', '∫ x/(1 + x²) dx = log(1 + x²)/2: sopra c’è quasi la derivata di sotto']]],
 ['fig', figLog(), 'Da 1 a e: [x·log x − x] = 0 − (−1) = 1.'],
 ['p', 'Un trucco in più: come primitiva di 1 puoi prendere x + k, col k che ti fa comodo. Per log(1 + x) prendi <b>x + 1</b>: il secondo integrale diventa ∫ 1 dx.'],
 ['f', '∫ log(1 + x) dx = (x + 1)·log(1 + x) − x', [['x', '> −1']]],
 ['es', 'arcoseno (costruito)', '∫_{0}^{1/2} arcsen x dx.', ['x·arcsen x − ∫ x/√(1 − x²) dx.', 'Una primitiva di x/√(1 − x²) è −√(1 − x²).', '[x·arcsen x + √(1 − x²)] da 0 a 1/2: π/12 + √3/2 − 1.'], '≈ 0,128.'],
 ['h', 'Il paradosso 0 = −1'],
 ['p', 'Fai per parti ∫ sen x/cos x dx, integrando sen x e derivando 1/cos x: viene «∫ sen x/cos x = −1 + ∫ sen x/cos x». Semplifichi e trovi 0 = −1. Dov’è il trucco?'],
 ['p', '∫ senza estremi non è un numero né una funzione precisa: è <b>una primitiva, a meno di una costante</b>. I due simboli ai lati possono essere due primitive diverse, che differiscono proprio di 1. Con gli estremi, [−1]_{a}^{b} = −1 + 1 = 0 e tutto torna.'],
 ['err', 'Trattare ∫ f(x) dx come un oggetto unico e semplificarlo. È una scrittura comoda ma «abusiva»: se qualcosa non torna, rimetti gli estremi.'],
 ['ricorda', ['Il fattore 1 nascosto.', '∫ log x e ∫ arctg x.', 'x + 1 al posto di x.', 'Il paradosso e la spiegazione.', 'Nel dubbio, metti gli estremi.']],
 ['prova', [['∫ di log x da 1 a 2?', '2·log 2 − 1.'], ['∫ x·log x dx: chi derivi?', 'log x.'], ['∫ log(x + 3) dx: primitiva di 1?', 'x + 3.']]]
] },

'l12e-1': { domanda: 'Che cosa cambia davvero quando cambi variabile?', pezzi: [
 ['p', 'In x·e^{x²} vedi x² e, lì accanto, quasi la sua derivata 2x. Quel fattore è lì apposta: chiama <b>y</b> la parte dentro, e l’integrale diventa quello di e^y.'],
 ['f', '∫_{a}^{b} f(G(x))·g(x) dx = ∫_{G(a)}^{G(b)} f(y) dy', [['y = G(x)', 'la nuova variabile'], ['g', 'è G′, e deve essere continua'], ['f', 'continua sui valori presi da G']]],
 ['passi', 'Da dove viene', [['(F(G(x)))′ = f(G(x))·g(x)', 'regola della catena, con F′ = f'], ['∫_{a}^{b} f(G(x))·g(x) dx = F(G(b)) − F(G(a))', 'teorema fondamentale'], ['= ∫_{G(a)}^{G(b)} f(y) dy', 'letto al contrario']]],
 ['p', 'In pratica scrivi <b>dy = g(x) dx</b> e sostituisci tutto, in tre mosse: la funzione, il dx, <b>gli estremi</b>.'],
 ['fig', figSost(), 'La funzione 2x·e^{−x²}, con x da 0 a 1,5.'],
 ['fig', figSost2(), 'Dopo y = x²: forma e larghezza diverse, area identica.'],
 ['es', 'il modello (costruito)', '∫_{0}^{2} x·e^{x²} dx.', ['y = x², dy = 2x dx, quindi x dx = dy/2.', 'Estremi: 0 → 0, 2 → 4.', '(1/2)∫_{0}^{4} e^y dy.'], '(e⁴ − 1)/2 ≈ 26,80.'],
 ['es', 'poi per parti (da lezione)', 'Una primitiva di x³·e^{x²}.', ['x³ = x²·x: in y diventa (1/2)·y·e^y.', 'Per parti: (1/2)(y − 1)·e^y.', 'Torno a x: y = x².'], '(x² − 1)·e^{x²}/2.'],
 ['p', 'Due strade, da non mescolare: con gli <b>estremi</b> li cambi e non torni più a x; per una <b>primitiva</b> alla fine devi rimettere G(x).'],
 ['err', 'Cambiare funzione e dx ma lasciare i vecchi estremi. Se x va da 0 a 2 e y = x², y va da 0 a <b>4</b>.'],
 ['ricorda', ['La formula.', 'La prova con la catena.', 'Funzione, dx, estremi.', 'Quando si torna a x.', 'Una sola variabile per volta.']],
 ['prova', [['∫ di 2x/(1 + x²) da 0 a 1?', 'log 2.'], ['∫ sen x·cos x dx con y = sen x?', 'sen² x/2.'], ['Con y = 1 − x gli estremi 0 e 1 diventano?', '1 e 0: compare un segno meno dal dy, e si raddrizzano.']]]
] },

'l12e-2': { domanda: 'Seni a potenza e logaritmi: c’è una mossa fissa?', pezzi: [
 ['p', 'Sì, una per ciascuno.'],
 ['h', 'Potenze dispari di seno o coseno'],
 ['p', 'Stacca <b>un</b> fattore: farà da dy. Quello che resta è una potenza pari, e la scrivi con l’altra funzione grazie a sen² + cos² = 1. Diventa un polinomio.'],
 ['passi', '∫_{0}^{π/2} sen³ x dx', [['sen³ x = (1 − cos² x)·sen x', 'ne stacco uno'], ['y = cos x,  sen x dx = −dy', 'estremi: 0 → 1, π/2 → 0'], ['−∫_{1}^{0} (1 − y²) dy = ∫_{0}^{1} (1 − y²) dy', 'il meno gira gli estremi'], ['1 − 1/3 = 2/3', 'polinomio']]],
 ['fig', figPot(), 'sen³ x sta sotto sen x, la cui area è 1.'],
 ['tab', ['hai', 'fai'], [['sen con esponente dispari', 'y = cos x'], ['cos con esponente dispari', 'y = sen x'], ['tutti pari', 'grande ritorno, o cos 2x']]],
 ['h', 'Logaritmi'],
 ['p', 'Se c’è già <b>1/x</b>, sei a posto: y = log x, dy = dx/x. Se non c’è, usa la sostituzione al contrario: x = e^y, <b>dx = e^y dy</b>. Il logaritmo sparisce e resta polinomio per esponenziale, che fai per parti.'],
 ['es', 'con 1/x (costruito)', '∫_{1}^{e²} (log x)³/x dx.', ['y = log x: da 0 a 2.', '∫_{0}^{2} y³ dy = 16/4.'], '4.'],
 ['es', 'senza 1/x (costruito)', '∫_{1}^{e} x·log x dx.', ['x = e^y: x·dx = e^{2y} dy, y da 0 a 1.', '∫_{0}^{1} y·e^{2y} dy = e²/2 − (e² − 1)/4.'], '(e² + 1)/4 ≈ 2,097.'],
 ['es', 'sen(log x) (completato da qui)', '∫_{1}^{e^π} sen(log x) dx.', ['x = e^y: ∫_{0}^{π} e^y·sen y dy.', 'Grande ritorno: [e^y(sen y − cos y)/2]_{0}^{π}.'], '(e^π + 1)/2 ≈ 12,07.'],
 ['err', 'Lasciare in giro una x dopo aver messo y. ∫ x³·y² dy non vuol dire niente: prima trasforma <b>ogni</b> x, poi integri.'],
 ['ricorda', ['Staccare un fattore.', 'Dispari e pari.', 'y = log x se c’è 1/x.', 'x = e^y altrimenti.', 'Una variabile sola.']],
 ['prova', [['cos³ x da 0 a π/2?', '2/3.'], ['∫ dx/(x·log x) per x > 1?', 'log(log x).'], ['sen² x·cos³ x: quale y?', 'y = sen x.']]]
] },

'l12e-3': { domanda: 'Come scegli la sostituzione senza andare a tentoni?', pezzi: [
 ['p', 'Una domanda sola: <b>c’è un pezzo la cui derivata sta già lì, come fattore?</b> A meno di una costante, che si aggiusta. Se sì, y è quel pezzo. Se no, quella sostituzione non serve.'],
 ['p', 'L’esempio più istruttivo sono tre integrali quasi identici.'],
 ['fig', figTre(), 'Basta un esponente diverso per cambiare strada.'],
 ['es', 'x³ sopra (da lezione)', '∫_{0}^{1} x³/(1 + x⁴) dx.', ['y = x⁴, dy = 4x³ dx.', '(1/4)∫_{0}^{1} dy/(1 + y).'], '(log 2)/4, circa 0,173.'],
 ['es', 'x sopra (da lezione)', '∫_{0}^{1} x/(1 + x⁴) dx.', ['x⁴ = (x²)²: y = x², dy = 2x dx.', '(1/2)∫_{0}^{1} dy/(1 + y²).'], 'π/8 ≈ 0,393.'],
 ['p', 'Con <b>x² sopra</b> non c’è la derivata di niente di utile: 1 + x⁴ va scomposto, e la tecnica è quella delle funzioni razionali.'],
 ['tab', ['se vedi', 'prova'], [['G′/G', 'log|G|'], ['G′/(1 + G²)', 'arctg G'], ['G′·e^G', 'e^G'], ['G′·G^α, α ≠ −1', 'G^{α+1}/(α + 1)'], ['G′/√(1 − G²)', 'arcsen G']]],
 ['p', 'Con la pratica questi li leggi senza nemmeno scrivere y.'],
 ['es', 'con la radice (costruito)', '∫_{0}^{2} x/√(1 + 2x²) dx.', ['G = 1 + 2x², G′ = 4x: manca un 4.', 'Primitiva: √(1 + 2x²)/2.', '(3 − 1)/2.'], '1.'],
 ['es', 'riconoscere l’arcotangente (costruito)', '∫_{0}^{log √3} e^x/(1 + e^{2x}) dx.', ['e^{2x} = (e^x)²: G = e^x.', 'arctg √3 − arctg 1 = π/3 − π/4.'], 'π/12.'],
 ['err', 'Aggiustare con una <b>funzione</b> invece che con un numero. Puoi moltiplicare e dividere per 4; non puoi «mettere una x che manca» e dividere per x fuori dall’integrale.'],
 ['ricorda', ['La domanda da farsi.', 'I tre casi con 1 + x⁴.', 'La tabella G′.', 'Solo i numeri si aggiustano.', 'Derivare per controllare.']],
 ['prova', [['∫ tg x dx?', '−log|cos x|.'], ['∫ x²·e^{x³} dx?', 'e^{x³}/3.'], ['∫ e^{x²} dx con y = x²?', 'Non funziona: manca il fattore x.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
