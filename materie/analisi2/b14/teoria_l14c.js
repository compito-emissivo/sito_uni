/* Teoria del Blocco 14 (Analisi 1, 2° semestre) · lezioni 81 e 83-85 della prof.ssa Ghisi, anno 2025/26: segno variabile, Dirichlet, serie e integrali. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
function figAssol() { var h = scat(10, 14, 130, '∫ |f| converge', C.ok) + scat(194, 14, 130, '∫ f converge', C.p) + T.freccia(144, 30, 190, 30, C.ok) + scat(10, 76, 130, '∫ |f| = +∞', C.d) + scat(194, 76, 130, '∫ f: non si sa', C.mu) + T.freccia(144, 92, 190, 92, C.d); return T.svg(334, 120, 'Se converge l’integrale del modulo converge quello della funzione; se quello del modulo diverge non si sa niente.', h); }
function figSinc() { var f = function (x) { return x ? M.sin(x) / x : 1; }, A = [], i; for (i = 0; i < 5; i++) A.push({ f: f, da: i * M.PI, a: (i + 1) * M.PI, c: i % 2 ? C.d : C.ok }); return G({ h: 200, alt: 'La funzione seno di x diviso x: archi positivi e negativi alternati, sempre più piccoli.', x: [-0.8, 17], y: [-0.45, 1.2], tx: [[M.PI, '']], aree: A, curve: [{ f: f, da: 0, a: 15.7, c: C.p }], testi: [[3.55, 0.06, 'π', { g: 13 }], [3.2, 0.95, 'archi alternati, sempre', { c: C.ok, b: 1, g: 13 }], [3.2, 0.77, 'più bassi: si compensano', { c: C.ok, b: 1, g: 13 }]] }); }
function figTri() { var f = function (x) { return M.abs(M.sin(x)) / x; }, S = [], A = [], k, a, m, b; function tr(a, m, b) { return function (x) { return x < m ? (x - a) / (m - a) / m : (b - x) / (b - m) / m; }; } for (k = 1; k < 4; k++) { a = k * M.PI; b = a + M.PI; m = a + M.PI / 2; A.push({ f: tr(a, m, b), da: a, a: b, c: C.s }); S.push([a, 0, m, 1 / m, C.s], [m, 1 / m, b, 0, C.s]); } return G({ h: 200, alt: 'Sotto ogni arco del modulo di seno di x diviso x si mette un triangolo che ci sta dentro.', x: [2, 13.4], y: [-0.045, 0.3], assi: false, aree: A, seg: S.concat([[2.2, 0, 13.2, 0, C.mu]]), curve: [{ f: f, da: 2.5, a: 13, c: C.p }], testi: [[5.6, 0.255, 'triangoli sotto gli archi', { c: C.s, b: 1, g: 13 }], [M.PI, -0.028, 'π', { a: 'middle', g: 13 }], [2 * M.PI, -0.028, '2π', { a: 'middle', g: 13 }], [3 * M.PI, -0.028, '3π', { a: 'middle', g: 13 }], [4 * M.PI, -0.028, '4π', { a: 'middle', g: 13 }]] }); }
function figScala() { var f = function (x) { return 1 / x; }, A = [], S = [], k; for (k = 1; k < 5; k++) { A.push({ f: (function (v) { return function () { return v; }; })(f(k + 1)), da: k, a: k + 1, c: C.ok }); S.push([k, f(k), k + 1, f(k), C.s], [k, 0, k, f(k), C.s], [k, f(k + 1), k + 1, f(k + 1), C.ok]); } S.push([5, 0, 5, f(4), C.s]); return G({ h: 210, alt: 'La curva 1 su x passa fra due file di rettangoli: quelli alti f(n) la coprono, quelli alti f(n+1) ci stanno sotto.', x: [-0.25, 5.9], y: [-0.17, 1.15], tx: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], aree: A, seg: S, curve: [{ f: f, da: 0.9, a: 5.6, c: C.p }], testi: [[2.15, 0.9, 'gialli, sopra: f(n)', { c: C.s, b: 1 }], [2.15, 0.72, 'verdi, sotto: f(n + 1)', { c: C.ok, b: 1 }]] }); }
function figResto() { var f = function (x) { return 2 / x; }, A = [{ f: f, da: 3, a: 7.6, c: C.p }], S = [], k; for (k = 4; k < 8; k++) S.push([k - 1, 0, k - 1, f(k), C.ok], [k - 1, f(k), k, f(k), C.ok], [k, 0, k, f(k), C.ok]); return G({ h: 195, alt: 'I termini dopo il numero k sono rettangoli che stanno sotto la curva da k in poi.', x: [-0.3, 8.2], y: [-0.22, 1.6], tx: [[3, 'k'], [4, 'k + 1']], aree: A, seg: S, curve: [{ f: f, da: 1.35, a: 7.6, c: C.p }], testi: [[2.6, 1.15, 'il resto sta sotto la curva,', { c: C.ok, b: 1, g: 13 }], [2.6, 0.97, 'da k in poi', { c: C.ok, b: 1, g: 13 }]] }); }

SITO.teoria('analisi2', 'b14', {
'l14c-1': { domanda: 'La funzione cambia segno: puoi ancora usare il confronto?', pezzi: [
 ['p', 'Non su f. Ma su <b>|f|</b> sì, perché è positiva. E se l’area di |f| è finita, quella di f a maggior ragione: con i segni qualcosa si toglie, niente si aggiunge.'],
 ['f', '∫_{E} |f| < +∞ ⇒ ∫_{E} f converge', [['si dice', 'che ∫ f converge assolutamente'], ['E', 'l’intervallo di integrazione, con i suoi problemi']]],
 ['fig', figAssol(), 'La freccia va in un verso solo.'],
 ['es', 'il caso tipico (da lezione)', '∫_{1}^{+∞} (sen x)/(x² + 4) dx.', ['|sen x| ≤ 1.', '|f| ≤ 1/(x² + 4) ≤ 1/x².', '∫_{1}^{+∞} 1/x² dx converge.'], 'Converge assolutamente.'],
 ['es', 'una funzione negativa (da lezione)', '∫_{−∞}^{−3} (arctg x)/(x² + x + 4) dx.', ['Per x < 0 l’arcotangente è negativa, sempre: basta cambiare segno.', '−arctg x → π/2 per x → −∞: è come 1/x².'], 'Converge. Segno costante, quindi nessun vero problema di segno.'],
 ['es', 'si può anche calcolare (costruito)', '∫_{0}^{+∞} e^{−x}·sen x dx.', ['|f| ≤ e^{−x}: converge assolutamente.', 'Primitiva: −e^{−x}(sen x + cos x)/2.', 'A +∞ va a 0, in 0 vale −1/2.'], '1/2.'],
 ['tab', ['∫ |f|', '∫ f'], [['converge', 'converge'], ['+∞', 'può convergere, divergere o essere indeterminato']]],
 ['err', 'Da ∫ |f| = +∞ concludere che ∫ f diverge. È l’errore più comune: (sen x)/x fa proprio il contrario, come vedi nel prossimo argomento.'],
 ['ricorda', ['L’enunciato.', 'Perché aiuta: |f| ≥ 0.', 'Il viceversa è falso.', 'L’esempio (sen x)/(x² + 4).', 'Se f ha segno costante, non serve.']],
 ['prova', [['∫_{1}^{+∞} (cos x)/x³ dx?', 'Converge assolutamente.'], ['∫_{0}^{1} (sen(1/x))/√x dx?', 'Converge assolutamente: sta sotto 1/√x.'], ['∫ |f| = +∞: che cosa sai di ∫ f?', 'Niente.']]]
] },

'l14c-2': { domanda: 'Perché (sen x)/x ha integrale finito, se 1/x non ce l’ha?', pezzi: [
 ['p', 'Perché gli archi si <b>compensano</b>: uno sopra, uno sotto, sempre più piccoli. È lo stesso meccanismo delle serie a segni alterni.'],
 ['fig', figSinc(), 'Ogni arco toglie quasi tutto quello che ha messo il precedente.'],
 ['p', 'Per dimostrarlo si integra <b>per parti</b>: il seno diventa coseno, che resta limitato, e 1/x diventa 1/x², che converge.'],
 ['passi', '∫_{0}^{+∞} (sen x)/x dx', [['da 0 a 1: proprio', 'in 0 la funzione tende a 1'], ['∫_{1}^{A} (sen x)/x dx = [−(cos x)/x]_{1}^{A} − ∫_{1}^{A} (cos x)/x² dx', 'per parti'], ['[−(cos x)/x]_{1}^{A} → cos 1', '(cos A)/A → 0'], ['|cos x|/x² ≤ 1/x²', 'converge assolutamente']]],
 ['p', 'Perché spezzare in 1 e non partire da 0? Perché in 0 i due termini per parti diventano <b>infiniti</b>, uno +∞ e uno −∞. Il problema lo avresti creato tu.'],
 ['h', 'Il criterio di Dirichlet'],
 ['f', '∫_{a}^{+∞} f(x)·g(x) dx converge', [['f', 'ha una primitiva F limitata su [a, +∞['], ['g', 'di classe C¹, debolmente decrescente, e tende a 0']]],
 ['p', 'f è quella che <b>oscilla</b>, g quella che <b>smorza</b>. La dimostrazione è l’integrazione per parti di prima, scritta in generale. Alla fine si trova −F(a)·g(a) − ∫_{a}^{+∞} F·g′ dx, e l’ultimo integrale converge assolutamente.'],
 ['es', 'un’onda che non si spegne (da lezione)', '∫_{0}^{+∞} cos(x²) dx.', ['y = x²: dx = dy/(2√y).', '(1/2)∫ (cos y)/√y dy.', 'In 0: come 1/√y, bene. A +∞: Dirichlet con g = 1/√y.'], 'Converge.'],
 ['idea', 'Per le serie, se la somma converge il termine va a 0. Per gli integrali <b>no</b>: cos(x²) continua a oscillare fra −1 e 1, ma gli archi diventano sempre più stretti. Resta vero questo: se ∫ f converge <b>e</b> f ha limite, il limite è 0.'],
 ['slide', 'Lezione 83. A p. 3, per parti con (cos y)/√y, il secondo termine va con il <b>+</b>: la derivata di 1/√y è negativa. A p. 4 la stima giusta è −M·∫ g′ = <b>M·g(a)</b>, non M, e nell’ultima riga davanti a ∫ F·g′ ci vuole il <b>−</b>. Le conclusioni sulla convergenza non cambiano.'],
 ['err', 'Usare Dirichlet con g che non decresce. «Tende a 0» da solo non basta: serve <b>decrescente</b>, almeno da un certo punto in poi.'],
 ['ricorda', ['L’immagine degli archi.', 'La mossa per parti.', 'Perché si spezza in 1.', 'Le ipotesi di Dirichlet.', 'cos(x²): converge senza tendere a 0.']],
 ['prova', [['∫_{1}^{+∞} (sen x)/√x dx?', 'Converge, ma non assolutamente.'], ['Chi è F per f = sen x?', '−cos x, limitata.'], ['∫_{2}^{+∞} (cos x)/(log x) dx?', 'Converge: Dirichlet.']]]
] },

'l14c-3': { domanda: 'Come dimostri che un integrale oscillante non converge?', pezzi: [
 ['p', 'Due situazioni. Se le oscillazioni non si smorzano, mostri <b>due successioni</b> con limiti diversi. Se c’è il modulo, metti sotto gli archi delle figure facili e <b>sommi le aree</b>.'],
 ['h', 'Senza modulo: indeterminato'],
 ['es', 'archi sempre più larghi (da lezione)', '∫_{0}^{+∞} cos √x dx.', ['x = y²: ∫ 2y·cos y dy = 2(y·sen y + cos y).', 'Con y = 2nπ: vale 2. Dopo aver tolto il valore iniziale, 2, resta 0.', 'Con y = 2nπ + π/2: 2y, che va a +∞.'], 'Indeterminato.'],
 ['h', 'Con il modulo: i triangolini'],
 ['p', 'Una funzione ≥ 0 dà un numero o +∞. Sotto ogni arco ci sta un triangolo. La somma dei triangoli è una <b>serie</b>: se diverge, diverge anche l’integrale.'],
 ['fig', figTri(), '|sen x|/x: base π, altezza il valore in mezzo.'],
 ['passi', '∫_{1}^{+∞} |sen x|/x dx = +∞', [['arco da kπ a (k + 1)π', 'k = 1, 2, 3, …'], ['altezza 1/(kπ + π/2)', 'il valore della funzione nel punto di mezzo'], ['area = π/(2(kπ + π/2)) = 1/(2k + 1)', 'base per altezza diviso 2'], ['Σ 1/(2k + 1) = +∞', 'come la serie armonica']]],
 ['p', 'Se non sei sicuro che il triangolo stia sotto, c’è una via <b>senza disegno</b>: fra kπ e (k + 1)π si ha 1/x ≥ 1/((k + 1)π), e l’arco di |sen x| ha area 2. Quindi ogni arco vale almeno 2/((k + 1)π), e la somma diverge.'],
 ['es', 'archi che si stringono (da lezione)', '∫_{0}^{+∞} |cos(x²)| dx.', ['Zeri in x_k = √(kπ + π/2).', 'Triangolo: (1/2)(x_{k+1} − x_k), che va come una costante per 1/√k.', 'Σ 1/√k diverge.'], '+∞. Senza modulo invece converge.'],
 ['tab', ['funzione, a +∞', 'senza modulo', 'con il modulo'], [['(sen x)/x²', 'converge', 'converge'], ['(sen x)/x', 'converge', '+∞'], ['cos(x²)', 'converge', '+∞'], ['cos √x', 'indeterminato', '+∞']]],
 ['p', 'Quando dentro c’è una potenza, tipo sen(x^{α}), comincia sempre con <b>y = x^{α}</b>: le oscillazioni diventano regolari e vedi subito chi smorza.'],
 ['slide', 'Lezione 84. A p. 1 l’ultimo termine è <b>−cos 1</b>, non −1; e per strada si perde un 2 davanti a tutto. A p. 3 i rettangolini sono messi male: fra kπ + π/3 e kπ + 2π/3 il coseno è <b>minore</b> di 1/2 in modulo. Vanno presi fra <b>kπ + 2π/3 e kπ + 4π/3</b>. La serie diverge lo stesso.'],
 ['err', 'Dire «la funzione non tende a 0, quindi l’integrale non converge». Per cos(x²) è falso. Bisogna guardare le <b>aree</b>, non le altezze.'],
 ['ricorda', ['Due successioni per l’indeterminato.', 'I triangoli per il modulo.', 'La serie che esce.', 'La via dell’arco da 2.', 'La tabella dei quattro casi.']],
 ['prova', [['Area di un arco di |sen x|?', '2.'], ['∫_{1}^{+∞} |sen x|/√x dx?', '+∞.'], ['∫_{1}^{+∞} |sen(x²)|/x dx?', '+∞: con y = x² è metà di |sen y|/y.']]]
] },

'l14d-1': { domanda: 'Che cosa c’entra una somma con un’area?', pezzi: [
 ['p', 'Ogni termine f(n) è l’area di un <b>rettangolo</b> di base 1 e altezza f(n). Una serie è quindi una fila di rettangoli. Se f scende, la curva passa fra due file: una sopra, una sotto.'],
 ['fig', figScala(), 'Con f(x) = 1/x: l’area sotto la curva sta in mezzo.'],
 ['f', 'Σ_{n=k+1}^{∞} f(n) ≤ ∫_{k}^{+∞} f(x) dx ≤ Σ_{n=k}^{∞} f(n)', [['ipotesi', 'f ≥ 0 e debolmente decrescente su [k, +∞['], ['quindi', 'serie e integrale convergono insieme o divergono insieme']]],
 ['passi', 'Perché', [['f(n + 1) ≤ f(x) ≤ f(n), per x in [n, n + 1]', 'f decresce'], ['f(n + 1) ≤ ∫_{n}^{n+1} f ≤ f(n)', 'integro su un intervallo lungo 1'], ['sommo su n ≥ k', 'e trovo la doppia disuguaglianza']]],
 ['p', 'Ora la serie armonica generalizzata si dimostra in una riga: Σ 1/n^{α} fa come ∫_{1}^{+∞} 1/x^{α} dx, cioè converge ⇔ <b>α > 1</b>.'],
 ['es', 'con il logaritmo (da lezione)', 'Σ_{n=2}^{∞} 1/(n·log^{α} n), con α > 0.', ['f(x) = 1/(x·log^{α} x) decresce per x ≥ 2.', 'L’integrale converge ⇔ α > 1, con y = log x.'], 'Converge ⇔ α > 1.'],
 ['es', 'quanto vale, circa? (costruito)', 'Σ_{n=1}^{∞} 1/n².', ['∫_{1}^{+∞} 1/x² dx = 1.', 'La somma da 2 in poi è ≤ 1.', 'Aggiungo il primo termine: totale fra 1 e 2.'], 'Fra 1 e 2. Il valore vero è circa 1,645.'],
 ['err', 'Credere che serie e integrale abbiano lo <b>stesso valore</b>. Hanno lo stesso comportamento, non lo stesso numero. E senza «decrescente» il criterio cade: una funzione può annullarsi in tutti gli interi e avere area infinita.'],
 ['ricorda', ['L’immagine dei rettangoli.', 'Le due ipotesi.', 'La doppia disuguaglianza.', 'Che cosa dice e che cosa no.', 'Σ 1/(n·log^{α} n).']],
 ['prova', [['Σ 1/(n·log n), da 2?', '+∞.'], ['Σ n·e^{−n²} converge?', 'Sì: ∫ x·e^{−x²} dx è finito, e f decresce da 1.'], ['Perché serve f decrescente?', 'Per incastrare f(x) fra f(n + 1) e f(n).']]]
] },

'l14d-2': { domanda: 'Di quanto sbagli se ti fermi al decimo termine di una serie?', pezzi: [
 ['p', 'Quello che butti via è una fila di rettangoli <b>sotto la curva</b>, da k in poi. L’integrale è quindi una stima dell’errore, e di solito si calcola.'],
 ['f', 'resto = Σ_{n=k+1}^{∞} f(n) ≤ ∫_{k}^{+∞} f(x) dx', [['k', 'l’ultimo termine che tieni']]],
 ['fig', figResto(), 'I rettangoli del resto stanno tutti sotto.'],
 ['es', 'un errore minore di 1/1000 (da lezione)', 'Σ_{n=1}^{∞} 1/n⁴: quanti termini?', ['Resto ≤ ∫_{k}^{+∞} 1/x⁴ dx = 1/(3k³).', 'Serve 3k³ > 1000.', 'k = 10 va bene; il primo che basta è k = 7, perché 3·7³ = 1029.'], 'Bastano 7 termini.'],
 ['h', 'Quanto in fretta cresce una somma che diverge'],
 ['passi', 'S_n = 1 + 1/√2 + … + 1/√n', [['∫_{1}^{n} 1/√x dx = 2√n − 2', 'la curva di riferimento'], ['S_n ≥ 2√n − 2 + 1/√n', 'rettangoli sopra, più l’ultimo termine'], ['S_n ≤ 2√n − 1', 'rettangoli sotto, più il primo termine'], ['S_n/√n → 2', 'carabinieri']]],
 ['es', 'con i numeri (costruito)', 'n = 100.', ['Da sotto: 20 − 2 + 0,1 = 18,1.', 'Da sopra: 20 − 1 = 19.'], 'S_100 è circa 18,59: sta in mezzo.'],
 ['h', 'Quanto in fretta va a zero una coda'],
 ['es', 'coda da n² in poi (da lezione)', 'Σ_{k=n²}^{∞} 1/(k + k²).', ['1/(x(x + 1)) = 1/x − 1/(x + 1).', '∫_{n²}^{+∞} = log(1 + 1/n²), che va come 1/n².', 'Il primo rettangolo vale circa 1/n⁴: non cambia il risultato.'], 'Va a 0 come 1/n².'],
 ['int', 'Quest’ultima si può anche fare esatta. È telescopica: 1/k − 1/(k + 1) si cancella a catena e resta proprio <b>1/n²</b>. Buon controllo della stima.'],
 ['err', 'Sbagliare l’estremo da cui parti. Il resto comincia dal termine k + 1, ma l’integrale parte da <b>k</b>: il rettangolo alto f(k + 1) sta fra k e k + 1.'],
 ['ricorda', ['Il resto sotto la curva.', '1/(3k³) per Σ 1/n⁴.', 'Le due stime di S_n.', 'S_n va come 2√n.', 'Da dove parte l’integrale.']],
 ['prova', [['Resto di Σ 1/n² dopo k termini?', 'Al massimo 1/k.'], ['1 + 1/2 + … + 1/n come cresce?', 'Come log n.'], ['Resto di Σ 1/n³ dopo 10 termini?', 'Al massimo 1/200.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
