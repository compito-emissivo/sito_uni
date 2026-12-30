/* Teoria del Blocco 14 (Analisi 1, 2° semestre) · lezioni 79-82 della prof.ssa Ghisi, anno 2025/26: integrali impropri, casi campione, confronto. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
function figTaglio() { var f = function (x) { return 1 / M.sqrt(x); }; return G({ h: 210, alt: 'La funzione 1 su radice di x fra 0 e 1: si toglie una striscia larga ε vicino a 0 e si guarda l’area che resta.', x: [-0.12, 1.45], y: [-0.6, 4.4], tx: [[0.12, 'ε'], [1, '1']], aree: [{ f: f, da: 0.12, a: 1, c: C.ok }], seg: [[0.12, 0, 0.12, f(0.12), C.s, 1], [1, 0, 1, 1, C.ok]], curve: [{ f: f, da: 0.05, a: 1.38, c: C.p }], testi: [[0.42, 2.6, 'area = 2 − 2√ε', { c: C.ok, b: 1 }], [0.42, 3.5, 'qui la funzione esplode', { c: C.s }]] }); }
function figPezzi() { var h = T.freccia(4, 70, 330, 70, C.mu), P = [[110, '0'], [220, '1']], K = [[8, 58], [58, 110], [110, 165], [165, 220], [220, 272], [272, 322]]; K.forEach(function (k, i) { var c = [C.p, C.s, C.ok, C.p, C.s, C.ok][i]; h += L(k[0] + 4, 52, k[1] - 4, 52, c, 0, 4) + s((k[0] + k[1]) / 2, 40, String(i + 1), { a: 'middle', b: 1, c: c }); }); P.forEach(function (p) { h += D.cerchio(p[0], 70, C.d) + s(p[0], 94, p[1], { a: 'middle', g: 13.5, b: 1, c: C.d }); }); [58, 165, 272].forEach(function (x) { h += L(x, 64, x, 76, C.mu); }); h += s(6, 94, '−∞', { g: 13.5, b: 1, c: C.d }) + s(326, 94, '+∞', { a: 'end', g: 13.5, b: 1, c: C.d }) + s(166, 16, 'un problema per pezzo, sempre in un estremo', { a: 'middle', g: 13 }); return T.svg(334, 104, 'Retta con i problemi in meno infinito, 0, 1 e più infinito: servono sei pezzi, separati da tre tagli a piacere.', h); }
function figCampioni() { var a = function (x) { return 1 / x / x; }, b = function (x) { return 1 / M.sqrt(x); }; return G({ h: 215, alt: 'Le curve 1 su x² e 1 su radice di x si incrociano in 1: prima di 1 è più bassa la radice, dopo 1 è più basso il quadrato.', x: [-0.25, 4.2], y: [-0.45, 3.6], tx: [[1, '1']], seg: [[1, 0, 1, 1, C.mu, 1]], curve: [{ f: a, da: 0.3, a: 4, c: C.p }, { f: b, da: 0.08, a: 4, c: C.s }], testi: [[1.35, 2.5, '1/x²: in 0 sale troppo', { c: C.p, b: 1 }], [1.5, 1.15, '1/√x: a +∞ resta alta', { c: C.s, b: 1 }]] }); }
function figLog() { return G({ h: 200, alt: 'Il logaritmo fra 0 e 1 sta sotto l’asse: l’area è finita e vale 1.', x: [-0.35, 2.1], y: [-3.6, 1.1], tx: [[1, '1', 1]], ty: [[-1, '−1']], aree: [{ f: M.log, da: 0.03, a: 1, c: C.d }], curve: [{ f: M.log, da: 0.03, a: 2, c: C.p }], testi: [[0.62, -1.8, 'area 1, contata negativa', { c: C.d, b: 1 }], [1.35, 0.75, 'log x', { c: C.p, b: 1 }]] }); }
function figConfr() { var gg = function (x) { return 2.2 / x; }, f = function (x) { return 1.1 / x * (1 + 0.45 * M.sin(3 * x)); }; return G({ h: 200, alt: 'La funzione f sta sotto g vicino a più infinito: se l’area di g è finita, lo è anche quella di f.', x: [-0.3, 6.2], y: [-0.4, 2.8], aree: [{ f: f, da: 1, a: 5.8, c: C.ok }], curve: [{ f: gg, da: 0.9, a: 5.8, c: C.s }, { f: f, da: 1, a: 5.8, c: C.p }], testi: [[2.1, 1.5, 'g: il tetto', { c: C.s, b: 1 }], [2.9, 2.1, 'f sta sotto', { c: C.p, b: 1 }]] }); }
function figStrano() { var f = function (x) { return 1 / (x * x + x - 2); }; return G({ h: 220, alt: 'La funzione 1 su x² più x meno 2 va a meno infinito a sinistra di 1 e a più infinito a destra.', x: [-0.4, 3.4], y: [-3, 3], tx: [[2, '2']], seg: [[1, -2.9, 1, 2.9, C.s, 1]], aree: [{ f: f, da: 0, a: 0.888, c: C.d }, { f: f, da: 1.107, a: 3.2, c: C.ok }], curve: [{ f: f, da: 0, a: 0.888, c: C.p }, { f: f, da: 1.107, a: 3.2, c: C.p }], testi: [[0.08, -2, '−∞', { c: C.d, b: 1, g: 16 }], [1.4, 1.9, '+∞', { c: C.ok, b: 1, g: 16 }], [1.15, -2, 'x = 1', { c: C.s, b: 1 }]] }); }
function figRegola() { var h = '', R = [['1. trovo i problemi', C.p], ['2. divido i pezzi', C.s], ['3. «brutalmente»: chi comanda?', C.ok], ['4. dimostro con il limite', C.d]]; R.forEach(function (r, i) { h += scat(40, 8 + i * 46, 250, r[0], r[1]); if (i < 3) h += T.freccia(165, 41 + i * 46, 165, 53 + i * 46, C.mu); }); return T.svg(330, 186, 'Le quattro mosse di un esercizio: problemi, pezzi, idea a occhio, dimostrazione con il confronto asintotico.', h); }

SITO.teoria('analisi2', 'b14', {
'l14a': { filo: 'Finora l’area stava dentro una scatola: intervallo limitato, funzione limitata. Qui una delle due cose cade, e l’area si definisce con un <b>limite</b>.' },
'l14b': { filo: 'Quasi mai serve calcolare: serve sapere <b>se converge</b>. Il lavoro è lo stesso delle serie, con in più i problemi nei punti al finito.' },
'l14c': { filo: 'Quando la funzione cambia segno il confronto non si può usare. Restano due strade: il valore assoluto, oppure le <b>compensazioni</b> fra archi.' },
'l14d': { filo: 'Serie e integrali si aiutano a vicenda. Una serie decrescente è una fila di <b>rettangoli</b>, e una curva ci passa in mezzo.' },

'l14a-1': { domanda: 'Che senso ha l’area sotto una curva che va all’infinito?', pezzi: [
 ['p', 'Togli una striscia larga ε attorno al punto brutto. Quello che resta è un integrale normale, e lo sai fare. Poi fai tendere <b>ε a 0</b> e guardi che cosa succede.'],
 ['p', 'Un integrale è <b>improprio</b> se la funzione non è limitata, oppure se non è limitato l’intervallo. Partiamo da quando il problema è uno solo, e sta in un estremo.'],
 ['f', '∫_{a}^{b} f = lim per ε → 0⁺ di ∫_{a+ε}^{b} f', [['quando', 'il problema è solo in a'], ['in b', 'si fa lo stesso, fermandosi a b − ε']]],
 ['f', '∫_{a}^{+∞} f = lim per A → +∞ di ∫_{a}^{A} f', [['quando', 'il problema è solo a +∞'], ['a −∞', 'si parte da A e si manda A → −∞']]],
 ['fig', figTaglio(), 'Con 1/√x l’area che resta tende a 2.'],
 ['tab', ['il limite è', 'si dice', 'esempio'], [['un numero', 'converge', '∫_{1}^{+∞} 1/x² dx = 1'], ['+∞ o −∞', 'diverge', '∫_{0}^{1} 1/x dx = +∞'], ['non esiste', 'indeterminato', '∫_{0}^{+∞} sen x dx']]],
 ['es', 'converge (da lezione)', '∫_{1}^{+∞} 1/x² dx.', ['∫_{1}^{A} 1/x² dx = 1 − 1/A.', 'A → +∞: 1/A → 0.'], '1. Figura infinitamente lunga, area finita.'],
 ['es', 'indeterminato (da lezione)', '∫_{0}^{+∞} sen x dx.', ['∫_{0}^{A} sen x dx = 1 − cos A.', 'Lungo A_n = 2nπ viene sempre 0.', 'Lungo B_n = 2nπ + π/2 viene sempre 1.'], 'Due successioni, due limiti diversi: il limite non esiste.'],
 ['idea', 'Se vicino al problema <b>f ≥ 0</b>, togliendo sempre meno l’area può solo crescere. Quindi il limite c’è: numero o +∞. L’indeterminato è roba da funzioni che cambiano segno, come per le serie.'],
 ['err', 'Vedere un denominatore nullo e gridare all’improprio. In 0 (sen x)/x tende a 1: è <b>limitata</b>, e su [0, 1] l’integrale è proprio. Prima il limite, poi il giudizio.'],
 ['ricorda', ['Le due cause.', 'La definizione con ε.', 'La definizione con A.', 'I quattro esiti.', 'Che cosa cambia se f ≥ 0.']],
 ['prova', [['∫_{0}^{1} 1/√x dx?', '2.'], ['∫_{0}^{+∞} e^{−x} dx?', '1.'], ['∫_{0}^{1} x·log x dx è improprio?', 'No: x·log x → 0, è limitata.']]]
] },

'l14a-2': { domanda: 'E se i problemi sono più di uno?', pezzi: [
 ['p', 'Si taglia, finché ogni pezzo ha <b>un problema solo</b> e ce l’ha in un estremo. Un problema dentro l’intervallo conta due volte: ci arrivi da sinistra e da destra.'],
 ['fig', figPezzi(), '∫_{−∞}^{+∞} 1/(x²(x − 1)) dx: 6 pezzi. I punti di taglio li scegli tu.'],
 ['p', 'Dove tagli non importa: cambiare il taglio sposta un pezzo di area normale, finita, da una parte all’altra.'],
 ['tab', ['i pezzi fanno', 'il totale è'], [['tutti finiti', 'la somma: converge'], ['qualche +∞, nessun −∞', '+∞'], ['qualche −∞, nessun +∞', '−∞'], ['+∞ e −∞ insieme', 'indeterminato'], ['uno è indeterminato', 'indeterminato']]],
 ['es', 'stesso segno (da lezione)', '∫_{−2}^{2} 1/x² dx.', ['Problema in 0: ∫_{−2}^{0} + ∫_{0}^{2}.', '∫_{ε}^{2} 1/x² dx = 1/ε − 1/2 → +∞.', 'A sinistra è uguale: +∞.'], '+∞. Se avessi usato la primitiva fra −2 e 2 avresti trovato −1, per una funzione positiva.'],
 ['es', 'segni opposti (da lezione)', '∫_{−2}^{2} 1/x³ dx.', ['Da 0 a 2: +∞.', 'Da −2 a 0: −∞.'], 'Indeterminato, anche se la funzione è dispari.'],
 ['p', 'Perché non dire «si cancellano»? Perché dipende da come ti avvicini. Se a destra togli ε e a sinistra 2ε, il conto dà un altro risultato. Un’area che dipende da come la guardi <b>non è definita</b>.'],
 ['err', 'Applicare la regola «dispari su intervallo simmetrico = 0» a un integrale improprio. Vale solo se i pezzi <b>convergono</b>.'],
 ['ricorda', ['Un problema per pezzo.', 'I problemi interni valgono doppio.', 'Il taglio non conta.', 'La tabella delle somme.', 'Niente compensazioni.']],
 ['prova', [['∫_{0}^{+∞} 1/√x dx: quanti pezzi?', '2: in 0 e a +∞.'], ['Quanto vale?', '+∞: il pezzo a +∞ diverge.'], ['∫_{−∞}^{+∞} x dx?', 'Indeterminato.']]]
] },

'l14b-1': { domanda: 'Quali potenze hanno area finita?', pezzi: [
 ['p', 'Sono due domande diverse. A <b>+∞</b> la curva deve scendere in fretta. In <b>0</b> deve salire piano. Per questo le condizioni su α sono opposte.'],
 ['f', '∫_{1}^{+∞} 1/x^{α} dx converge ⇔ α > 1', [['se converge', 'vale 1/(α − 1)'], ['altrimenti', 'fa +∞']]],
 ['f', '∫_{0}^{1} 1/x^{α} dx converge ⇔ α < 1', [['se converge', 'vale 1/(1 − α)'], ['altrimenti', 'fa +∞']]],
 ['fig', figCampioni(), 'In 1 si scambiano: chi va bene da una parte va male dall’altra.'],
 ['passi', 'Perché, a +∞ e con α ≠ 1', [['∫_{1}^{A} x^{−α} dx = (A^{1−α} − 1)/(1 − α)', 'primitiva di una potenza'], ['α > 1: A^{1−α} → 0', 'esponente negativo: resta 1/(α − 1)'], ['α < 1: A^{1−α} → +∞', 'esponente positivo: diverge']]],
 ['p', 'Con <b>α = 1</b> la primitiva è log x, che va a −∞ in 0 e a +∞ all’infinito. Il caso di confine diverge <b>da tutte e due le parti</b>.'],
 ['es', 'due valori (costruito)', '∫_{1}^{+∞} 1/x³ dx e ∫_{0}^{1} 1/√x dx.', ['α = 3 > 1: 1/(3 − 1) = 1/2.', 'α = 1/2 < 1: 1/(1 − 1/2) = 2.'], '1/2 e 2.'],
 ['slide', 'Lezione 80, p. 2: nel riquadro c’è scritto giusto, «diverge se α ≤ 1». Poco sotto, all’inizio della dimostrazione, compare «diverge se α ≥ 1»: è una svista, il verso è <b>α ≤ 1</b>.'],
 ['err', 'Imparare «serve α > 1» e basta. È la regola delle serie, e vale solo <b>a +∞</b>. In un punto al finito la regola si ribalta.'],
 ['ricorda', ['La regola a +∞.', 'La regola in 0.', 'Il caso α = 1.', 'I due valori.', 'Perché ∫_{0}^{+∞} 1/x^{α} non converge mai.']],
 ['prova', [['∫_{0}^{1} 1/x² dx?', '+∞.'], ['∫_{1}^{+∞} 1/x^{1,01} dx converge?', 'Sì, e vale 100.'], ['∫_{0}^{1} 1/∛x dx?', '3/2.']]]
] },

'l14b-2': { domanda: 'Il logaritmo aiuta o rovina la convergenza?', pezzi: [
 ['p', 'Il logaritmo è lentissimo. Conta solo quando la potenza è <b>al confine</b>, cioè quando c’è 1/x: lì è lui a decidere.'],
 ['f', '∫_{2}^{+∞} 1/(x·log^{α} x) dx converge ⇔ α > 1', [['log^{α} x', '(log x)^{α}'], ['perché da 2', 'in x = 1 il logaritmo si annulla: sarebbe un altro problema']]],
 ['passi', 'Dimostrazione in due righe', [['y = log x, dy = dx/x', 'la derivata del logaritmo è già lì'], ['∫_{log 2}^{+∞} 1/y^{α} dy', 'è il caso campione, con α > 1']]],
 ['p', 'In 0 il logaritmo va a −∞, ma così piano che l’area è finita.'],
 ['f', '∫_{0}^{1} log x dx = −1', [['primitiva', 'x·log x − x'], ['serve', 'ε·log ε → 0, limite notevole']]],
 ['fig', figLog(), 'Un pozzo senza fondo, con area 1.'],
 ['es', 'il conto (da lezione)', '∫_{ε}^{1} log x dx.', ['[x·log x − x]_{ε}^{1} = −1 − ε·log ε + ε.', 'Per ε → 0⁺ gli ultimi due pezzi vanno a 0.'], '−1.'],
 ['es', 'con α = 2 (costruito)', '∫_{e}^{+∞} 1/(x·log² x) dx.', ['y = log x: x = e dà y = 1.', '∫_{1}^{+∞} 1/y² dy.'], '1.'],
 ['tab', ['a +∞', 'converge?'], [['1/(x·log x)', 'no'], ['1/(x·log² x)', 'sì'], ['1/(x^{1,1}·log x)', 'sì: basta la potenza'], ['log x/x', 'no: è più grande di 1/x']]],
 ['err', 'Dire «1/(x·log x) è più piccola di 1/x, quindi converge». Stare sotto a una funzione che <b>diverge</b> non dice niente.'],
 ['ricorda', ['La regola con log^{α}.', 'La sostituzione y = log x.', '∫_{0}^{1} log x dx.', 'La primitiva del logaritmo.', 'Quando il logaritmo conta davvero.']],
 ['prova', [['∫_{2}^{+∞} 1/(x·√(log x)) dx?', '+∞: α = 1/2.'], ['∫_{0}^{1} log² x dx converge?', 'Sì, e vale 2.'], ['Una primitiva di 1/(x·log x)?', 'log(log x), per x > 1.']]]
] },

'l14b-3': { domanda: 'Come decidi se converge senza trovare una primitiva?', pezzi: [
 ['p', 'Confronti con un caso campione. Se la tua area sta <b>dentro</b> una finita, è finita. Se ne <b>contiene</b> una infinita, è infinita. Tutto questo con funzioni ≥ 0 e un problema solo.'],
 ['f', '0 ≤ f ≤ g: se ∫ g converge, converge ∫ f; se ∫ f = +∞, allora ∫ g = +∞', [['basta', 'che valga vicino al problema']]],
 ['fig', figConfr(), 'L’area verde è prigioniera sotto g.'],
 ['p', 'Le disuguaglianze sono scomode. Il <b>confronto asintotico</b> guarda solo il rapporto, nel punto del problema.'],
 ['tab', ['f/g tende a', 'che cosa puoi dire'], [['l, con 0 < l < +∞', '∫ f e ∫ g fanno la stessa cosa'], ['0', 'se ∫ g converge, converge ∫ f'], ['+∞', 'se ∫ g diverge, diverge ∫ f']]],
 ['es', 'a +∞ (da lezione)', '∫_{1}^{+∞} (x + x³ + 4x²)/(x⁴ + x² + 4) dx.', ['Brutalmente: x³/x⁴ = 1/x.', 'Il rapporto con 1/x tende a 1.'], 'Diverge a +∞.'],
 ['es', 'in 0 (da lezione)', '∫_{0}^{1} arctg(x + x²)/(x^{3/2} + x⁴) dx.', ['Sopra comanda x, sotto x^{3/2}: in 0 vince la potenza più piccola.', 'x/x^{3/2} = 1/√x, con α = 1/2.', 'Il rapporto tende a 1.'], 'Converge.'],
 ['h', 'La trappola dell’estremo sbagliato'],
 ['p', '∫_{0}^{+∞} (arctg x)/(x² + 3x + 4) dx si comporta come 1/x² <b>solo a +∞</b>. Se confronti da 0 trovi ∫_{0}^{+∞} 1/x² dx = +∞ e concludi male: quell’infinito viene da 0, dove la tua funzione non ha nessun problema.'],
 ['ul', ['Rimedio 1: spezza in 1. Da 0 a 1 è proprio, da 1 in poi confronti con 1/x². <b>Converge</b>.', 'Rimedio 2: confronta con 1/(x² + 1), che in 0 è tranquilla e da 0 a +∞ ha integrale π/2.']],
 ['err', 'Fare il limite del rapporto nel posto sbagliato. Se il problema è in 0, il limite va fatto <b>per x → 0</b>, anche se l’intervallo arriva a 100.'],
 ['ricorda', ['Le ipotesi: f ≥ 0, un problema.', 'Confronto, nei due versi.', 'I tre casi dell’asintotico.', 'Chi comanda in 0 e a +∞.', 'I due rimedi.']],
 ['prova', [['∫_{1}^{+∞} (sen² x)/(x² + x⁴) dx?', 'Converge: sta sotto 1/x⁴.'], ['∫_{0}^{1} 1/(x + √x) dx?', 'Converge: in 0 comanda √x.'], ['f/g → 0 e ∫ g = +∞: che cosa sai?', 'Niente.']]]
] },

'l14b-4': { domanda: 'Che cosa fai se il problema è in un punto qualunque, tipo x = 1?', pezzi: [
 ['p', 'Lo <b>sposti in 0</b>. Con y = x − 1, oppure y = 1 − x se ci arrivi da sinistra, torni al caso campione. Quello che conta è la distanza dal punto.'],
 ['f', 'vicino a x₀: ∫ 1/|x − x₀|^{α} dx converge ⇔ α < 1', [['α', 'quanto in fretta esplode'], ['valgono', 'le regole di 0, non quelle di +∞']]],
 ['es', 'radice (da lezione)', '∫_{0}^{1} 1/√(1 − x⁴) dx.', ['1 − x⁴ = (1 − x)(1 + x)(1 + x²).', 'In 1 gli altri fattori fanno 2·2 = 4, e √4 = 2.', 'Si comporta come 1/(2√(1 − x)): α = 1/2.'], 'Converge.'],
 ['es', 'logaritmo (da lezione)', '∫_{1}^{4} 1/log x dx.', ['y = x − 1: ∫_{0}^{3} 1/log(1 + y) dy.', 'log(1 + y)/y → 1: è come 1/y.'], '+∞.'],
 ['es', 'un problema interno (da lezione)', '∫_{0}^{+∞} 1/(x² + x − 2) dx.', ['x² + x − 2 = (x − 1)(x + 2).', 'Vicino a 1 è come 1/(3(x − 1)).', 'Da 0 a 1: −∞. Da 1 a 4: +∞. Da 4 a +∞: converge.'], 'Indeterminato.'],
 ['fig', figStrano(), 'I due lati di x = 1 tirano da parti opposte.'],
 ['es', 'zero che non sai calcolare (da lezione)', '∫_{0}^{+∞} 1/∛(x⁴ + x − 4) dx.', ['Per x > 0, x⁴ + x − 4 cresce: un solo zero x₀.', 'Lì la derivata è 4x₀³ + 1 ≠ 0: è come una costante per (x − x₀).', 'In x₀: α = 1/3 < 1, bene. A +∞: x^{−4/3}, bene.'], 'Converge. x₀ non serve conoscerlo.'],
 ['h', 'Spezzare la funzione, non l’intervallo'],
 ['p', '(cos x − 1)/x su [0, 1] è proprio: in 0 tende a 0. Se la scrivi come (cos x)/x meno 1/x ottieni +∞ − ∞ e sembra indeterminato. Ma lì stai sommando <b>sullo stesso intervallo</b>: la regola dei pezzi non c’entra.'],
 ['p', 'Una somma di funzioni si può separare solo se i pezzi convergono tutti, o divergono tutti <b>dalla stessa parte</b>.'],
 ['err', 'Usare α > 1 in un punto al finito. Vicino a x₀ vuoi una funzione che esplode <b>piano</b>: α < 1.'],
 ['ricorda', ['Sposta in 0.', 'Fattorizza e congela gli altri fattori.', 'α < 1 al finito.', 'Zero semplice = esponente 1.', 'Quando si può separare una somma.']],
 ['prova', [['∫_{0}^{2} 1/|x − 1|^{2/3} dx?', 'Converge, e vale 6.'], ['∫_{0}^{1} 1/(1 − x²) dx?', '+∞.'], ['∫_{0}^{1} 1/√(1 − x²) dx?', 'π/2.']]]
] },

'l14b-5': { domanda: 'Come affronti un esercizio con α, dall’inizio alla fine?', pezzi: [
 ['p', 'Con un ordine fisso. L’idea si trova «brutalmente», come dice la prof. Il confronto asintotico serve dopo, per <b>dimostrarla</b>.'],
 ['fig', figRegola(), 'Sempre queste quattro mosse.'],
 ['h', 'Il logaritmo si paga con un pezzetto di esponente'],
 ['es', '(log x)/x^{α}, da 1 a +∞, α > 0 (da lezione)', 'Per quali α converge?', ['α ≤ 1: per x ≥ e, log x ≥ 1, quindi stai sopra 1/x^{α}. Diverge.', 'α > 1: scegli β con 1 < β < α.', 'Il rapporto con 1/x^{β} è (log x)/x^{α−β} → 0, e 1/x^{β} converge.'], 'α > 1.'],
 ['p', 'Il trucco del <b>β in mezzo</b> torna spesso. Con α = 1,1 prendi β = 1,05: resta ancora una potenza positiva per battere il logaritmo.'],
 ['h', 'Due problemi, un parametro'],
 ['es', 'sen(x² + x⁴)/(x^{α} + x^{20}), da 0 a +∞, α > 0 (da lezione)', 'Per quali α converge?', ['Da 1 a +∞: in modulo sta sotto 1/x^{20}. Sempre bene.', 'In 0 sopra comanda x². Sotto, la potenza più piccola.', 'Se α ≤ 20: x²/x^{α} = 1/x^{α−2}. Serve α − 2 < 1.', 'Se α > 20: x²/x^{20} = 1/x^{18}. Diverge.'], 'α < 3.'],
 ['h', 'Un problema in π/2'],
 ['es', '(tg x)^{α}, da 0 a π/2, α > 0 (da lezione)', 'Per quali α converge?', ['In π/2 il seno fa 1: conta 1/cos^{α} x.', 'y = π/2 − x: cos x = sen y, che è come y.', '1/y^{α} in 0.'], 'α < 1.'],
 ['es', '1/∛(log x), da 0 a +∞ (da lezione)', 'Converge?', ['In 0 tende a 0: nessun problema.', 'In 1: come 1/∛(x − 1), α = 1/3. Converge dai due lati.', 'A +∞: diviso 1/x fa x/∛(log x) → +∞. Diverge.'], '+∞: gli altri pezzi sono finiti.'],
 ['err', 'Fermarsi al primo problema che va bene. Il parametro deve accontentare <b>tutti</b> i pezzi insieme: si fa l’intersezione.'],
 ['ricorda', ['Le quattro mosse.', 'In 0 vince l’esponente piccolo.', 'A +∞ vince quello grande.', 'Il β in mezzo.', 'L’intersezione delle condizioni.']],
 ['prova', [['1/(x^{α} + x³) da 0 a +∞, α > 0?', 'α < 1.'], ['(sen x)/x^{α} da 0 a 1?', 'α < 2.'], ['(log x)/x² da 1 a +∞?', 'Converge, e vale 1.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
