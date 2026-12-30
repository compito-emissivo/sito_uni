/* Teoria del Blocco 9 di Analisi, terza parte · lezioni 63-65 della prof.ssa Ghisi (funzioni lipschitziane, migliori costanti, successioni da equazioni, esercizi vari).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b9_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function cbrt(x) { return x < 0 ? -M.pow(-x, 1 / 3) : M.pow(x, 1 / 3); }
function figFarf() { function f(x) { return M.sin(x) * 0.95; } return G({ h: 205, alt: 'Farfalla: due rette di pendenza più e meno L da un punto del grafico; la curva resta nelle ali laterali.', x: [-3.2, 3.6], y: [-2.8, 2.8], aree: [{ f: function (x) { return x; }, g: function (x) { return -x; }, da: 0, a: 2, c: C.ok }, { f: function (x) { return -x; }, g: function (x) { return x; }, da: -2, a: 0, c: C.ok }], seg: [[-2, -2, 2, 2, C.s], [-2, 2, 2, -2, C.s]], curve: [{ f: f, da: -3, a: 3, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5]], testi: [[0.2, 2.2, 'pendenza L', { c: C.s, b: 1 }], [0.2, -2.6, 'pendenza −L', { c: C.s, b: 1 }]] }); }
function figRad() { var p = [[2, C.ok], [0.7, C.s], [0.15, C.d]], sg = p.map(function (q) { var m = 1 / M.sqrt(q[0]), X = M.min(2.7, 1.8 / m); return [0, 0, X, m * X, q[1]]; }); return G({ h: 200, alt: 'Radice di x e tre segmenti dall’origine sempre più ripidi man mano che il secondo punto si avvicina a zero.', x: [-0.35, 3.2], y: [-0.35, 2.35], seg: sg, curve: [{ f: M.sqrt, da: 0, a: 3, c: C.p, w: 3 }], punti: p.map(function (q) { return [q[0], M.sqrt(q[0]), q[1], 0, 5]; }), testi: [[0.8, 2.05, 'sempre più ripide', { c: C.d, b: 1 }], [2.3, 1.2, '√x', { c: C.p, b: 1 }]] }); }
function figVal() { return G({ h: 195, alt: 'Il valore assoluto: due semirette di pendenza meno 1 e 1, con un angolo in zero.', x: [-3.2, 3.4], y: [-0.7, 3.2], seg: [[-2, 2, 1, 1, C.s, 1]], curve: [{ f: M.abs, da: -2.9, a: 2.9, c: C.p, w: 3 }], punti: [[-2, 2, C.s, 0, 5], [1, 1, C.s, 0, 5], [0, 0, C.d, 0, 5]], testi: [[0.15, 2.35, 'pendenza −1/3', { c: C.s, b: 1 }], [0.3, -0.45, 'angolo', { c: C.d, b: 1 }]] }); }
function figCost() { return G({ h: 200, alt: 'La funzione 2x più 3 fratto x più 1 scende da 3 verso 2 senza raggiungerlo.', x: [-0.7, 8], y: [-0.5, 3.6], ty: [[2, '2'], [3, '3']], seg: [[0, 2, 7.6, 2, C.s, 1]], aree: [{ f: function () { return 2; }, g: function () { return 0; }, da: 0, a: 7.5, c: C.ok }], curve: [{ f: function (x) { return (2 * x + 3) / (x + 1); }, da: 0, a: 7.6, c: C.p, w: 3 }], punti: [[0, 3, C.p, 1, 5]], testi: [[1.6, 0.9, 'altezze c che vanno bene', { c: C.ok, b: 1 }], [2.7, 2.7, '(2x + 3)/(x + 1)', { c: C.p, b: 1 }]] }); }
function figXn() { function f(x) { return x * x * x - x; } var n = 12, x = 2.4362, a = cbrt(n) - 1, b = cbrt(n) + 1; return G({ h: 215, alt: 'x al cubo meno x e l’altezza n: la soluzione x n sta fra radice cubica di n meno 1 e radice cubica di n più 1.', x: [-2, 4.3], y: [-5, 29], tx: [], seg: [[0, n, x, n, C.s, 1], [x, 0, x, n, C.s, 1], [a, 0, a, f(a), C.mu, 1], [b, 0, b, f(b), C.mu, 1]], curve: [{ f: f, da: -1.75, a: 3.2, c: C.p, w: 3 }], punti: [[x, n, C.s, 0, 5], [a, f(a), C.ok, 0, 5]], testi: [[-0.5, 11.3, 'n', { c: C.s, b: 1 }], [2.25, -4, 'x_n', { c: C.s, b: 1 }], [0.5, -4, '∛n − 1', { c: C.ok, b: 1 }], [3.1, -4, '∛n + 1', { c: C.ok, b: 1 }]] }); }
function figExpS() { function S(n) { return function (x) { var a = 0, t = 1, k; for (k = 0; k <= n; k++) { a += t; t *= x / (k + 1); } return a; }; } return G({ h: 215, alt: 'e alla x e le somme parziali con 1, 2 e 4 termini oltre il primo: si avvicinano sempre di più.', x: [-2.6, 2.9], y: [-1.9, 8], curve: [{ f: S(1), da: -2.4, a: 2.4, c: C.mu, w: 2 }, { f: S(2), da: -2.4, a: 2.4, c: C.s, w: 2 }, { f: S(4), da: -2.4, a: 2.3, c: C.ok, w: 2 }, { f: M.exp, da: -2.4, a: 2.05, c: C.p, w: 3 }], testi: [[0.55, 6.6, 'e^x', { c: C.p, b: 1 }], [2.42, 7.1, 'S₄', { c: C.ok, b: 1 }], [2.45, 5, 'S₂', { c: C.s, b: 1 }], [2.45, 3.1, 'S₁', { b: 1 }]] }); }
function figCbrt() { return G({ h: 190, alt: 'La radice cubica: definita anche per x negativo, con tangente verticale in zero.', x: [-3.5, 3.7], y: [-1.9, 2], seg: [[0, -1.5, 0, 1.5, C.d]], curve: [{ f: cbrt, da: -3.3, a: 3.3, c: C.p, w: 3 }], punti: [[0, 0, C.d, 0, 5], [-1, -1, C.s, 0, 5]], testi: [[0.25, 1.65, 'in 0: verticale', { c: C.d, b: 1 }], [-3.3, -0.75, 'f′(−1) = 1/3', { c: C.s, b: 1 }]] }); }
function figXsen() { function f(x) { return x * x * x - x * M.sin(x); } return G({ h: 205, alt: 'x al cubo meno x seno di x sta fra x al cubo meno x e x al cubo più x per x positivo.', x: [-0.5, 3.2], y: [-1.6, 13], curve: [{ f: function (x) { return x * x * x + x; }, da: 0, a: 2.15, c: C.s, w: 2 }, { f: function (x) { return x * x * x - x; }, da: 0, a: 2.45, c: C.ok, w: 2 }, { f: f, da: 0, a: 2.42, c: C.p, w: 3 }], punti: [[0, 0, C.s, 0, 5]], testi: [[0.9, 9.5, 'x³ + x', { c: C.s, b: 1 }], [2.2, 5.2, 'x³ − x', { c: C.ok, b: 1 }]] }); }

SITO.teoria('analisi', 'b9', {
'l63': { filo: 'Una funzione è lipschitziana se ha un <b>limite di velocità</b>: fra due punti qualunque non può salire o scendere più ripida di L. Per le funzioni derivabili il limite si legge sul tachimetro, cioè su f′.' },
'l64': { filo: 'Due tipi di esercizio che sembrano difficili e hanno uno schema fisso: trovare la <b>costante migliore</b> in una disuguaglianza, e capire come cresce una successione definita da un’<b>equazione che non sai risolvere</b>.' },
'l65': { filo: 'Quattro esercizi che riprendono pezzi di tutto il corso: Taylor, radici cubiche di numeri negativi, Leibniz, una successione implicita dentro una serie.' },

'l63-1': { domanda: 'Che cosa vuol dire che una funzione è lipschitziana?', pezzi: [
 ['p', 'Autostrada con limite 130: in un’ora non puoi aver fatto più di 130 km, in due ore non più di 260. Lo spostamento è <b>al più L volte</b> il tempo. Una funzione lipschitziana è una che rispetta un limite così, fra due punti qualunque.'],
 ['f', '|f(x) − f(y)| ≤ L·|x − y|  per ogni x, y nell’insieme', [['L', 'un numero fisso, lo stesso per tutte le coppie'], ['costante di Lipschitz', 'la più piccola L che funziona']]],
 ['fig', figFarf(), 'Metti la farfalla in un punto qualunque del grafico: la curva non esce mai dalle ali verdi.'],
 ['p', 'Conseguenza: una funzione lipschitziana è <b>sempre continua</b>. Se y → x, il membro destro va a 0 e trascina il sinistro. Il contrario è falso, e i due esempi della lezione mostrano i due modi di sbagliare.'],
 ['tab', ['funzione', 'come viola il limite'], [['√x su [0, 1]', 'vicino a 0 è troppo ripida'], ['x² su [1, +∞[', 'diventa sempre più ripida andando lontano']]],
 ['passi', '√x non lo è su [0, 1]', [['supponiamo √x − √y ≤ L|x − y| con y = 0', 'per assurdo'], ['√x ≤ L·x', 'per ogni x in [0, 1]'], ['1/√x ≤ L per ogni x in ]0, 1]', 'divido per x > 0'], ['ma 1/√x → +∞', 'assurdo']]],
 ['passi', 'x² non lo è su [1, +∞[', [['x_k = k,  y_k = k + 1', 'punti sempre a distanza 1'], ['|f(x_k) − f(y_k)| = 2k + 1', 'cresce senza fine'], ['2k + 1 ≤ L·1 per ogni k', 'impossibile']]],
 ['p', 'Lo schema per dire <b>no</b> è lo stesso: trova coppie di punti in cui il rapporto |f(x) − f(y)|/|x − y| diventa grande quanto vuoi.'],
 ['es', 'dire sì a mano (costruito)', 'x² su [0, 3].', ['|x² − y²| = |x + y|·|x − y|.', 'Con x, y in [0, 3]: |x + y| ≤ 6.'], 'Lipschitziana con L = 6. La stessa formula su [1, +∞[ non lo è: conta <b>l’insieme</b>.'],
 ['err', 'Scegliere L dopo aver visto x e y. L deve andare bene per tutte le coppie insieme: «per ogni coppia esiste L» è vero per qualunque funzione e non dice niente.'],
 ['ricorda', ['La definizione con il «per ogni» al posto giusto.', 'Perché implica la continuità.', '√x vicino a 0.', 'x² lontano.', 'Lo schema per dire no.']],
 ['prova', [['Una costante è lipschitziana?', 'Sì, con L = 0.'], ['3x − 7: quale L?', '3.'], ['1/x su ]0, 1]?', 'No: non è limitata, e su un intervallo limitato una lipschitziana lo è.']]]
] },

'l63-2': { domanda: 'Come controlli se è lipschitziana guardando la derivata?', pezzi: [
 ['f', 'f derivabile nell’intervallo I:  f lipschitziana in I  ⟺  f′ limitata in I', [['costante migliore', 'sup |f′| su I'], ['I', 'deve essere un intervallo, senza buchi']]],
 ['passi', 'Se |f′| ≤ M allora è lipschitziana', [['f(x) − f(y) = f′(c)(x − y)', 'Lagrange fra x e y. Serve l’intervallo'], ['|f(x) − f(y)| = |f′(c)|·|x − y| ≤ M|x − y|', 'fatto, con L = M']]],
 ['passi', 'Se è lipschitziana allora |f′| ≤ L', [['|f(x) − f(x₀)|/|x − x₀| ≤ L', 'dalla definizione'], ['passo al limite per x → x₀', 'il limite esiste perché f è derivabile'], ['|f′(x₀)| ≤ L', 'le disuguaglianze deboli passano al limite']]],
 ['p', 'La prima metà dice che sup |f′| va bene come L; la seconda che nessuna L più piccola va bene. Insieme: la costante di Lipschitz è <b>sup |f′|</b>.'],
 ['tab', ['funzione', '|f′|', 'lipschitziana?'], [['sen x su ℝ', '|cos x| ≤ 1', 'sì, L = 1'], ['√x su [1, +∞[', '1/(2√x) ≤ 1/2', 'sì, L = 1/2'], ['√x su ]0, 1[', '1/(2√x) → +∞', 'no'], ['x² su [1, +∞[', '2x → +∞', 'no'], ['sen(x³)/x su [1, +∞[', 'contiene 3x·cos(x³)', 'no']]],
 ['fig', figRad(), '√x vicino a 0: pendenze senza tetto. Da 1 in poi, mai più di 1/2.'],
 ['p', 'L’ultima della tabella è istruttiva: la funzione va a 0, sembra innocua, ma fa ondine sempre più fitte. In x³ = 2kπ la derivata vale 3x, grande quanto vuoi. <b>Limitata non vuol dire lipschitziana.</b>'],
 ['f', '|sen x − sen y| ≤ |x − y|,  |cos x − cos y| ≤ |x − y|,  |arctg x − arctg y| ≤ |x − y|', [['perché', 'in tutti e tre i casi |f′| ≤ 1']]],
 ['es', 'la costante migliore (costruito)', 'f(x) = log(1 + x²) su ℝ.', ['f′ = 2x/(1 + x²).', '|f′| è massima dove 1 + x² − 2x² = 0, cioè x = ±1.', '|f′(1)| = 1.'], 'Lipschitziana con costante 1.'],
 ['slide', 'Lezione 63, p. 2: per √x su [1, +∞[ c’è scritto f′(x) = 1/√x. Manca il 2: è <b>1/(2√x)</b>. La conclusione (lipschitziana) resta vera, ma la costante migliore è 1/2, non 1.'],
 ['err', 'Usare il teorema dove f non è derivabile. |x| non ha derivata in 0 eppure è lipschitziana: lì si torna alla definizione.'],
 ['ricorda', ['L’enunciato con l’ipotesi «derivabile».', 'Le due dimostrazioni.', 'Costante = sup |f′|.', 'Dipende dall’insieme.', 'Le tre disuguaglianze notevoli.']],
 ['prova', [['sen(5x): costante?', '5.'], ['e^x su ]−∞, 0]?', 'Sì, L = 1.'], ['e^x su ℝ?', 'No.']]]
] },

'l63-3': { domanda: 'Come si applica in pratica, e che succede con |x|?', pezzi: [
 ['p', '(f(x) − f(y))/(x − y) è la pendenza del segmento che unisce due punti del grafico. Lipschitziana vuol dire: <b>tutte</b> queste pendenze stanno fra −L e L.'],
 ['es', 'due insiemi, due risposte (da lezione)', 'f(x) = x³ − 2x² + sen x su [0, 1] e su [1, +∞[.', ['f′ = 3x² − 4x + cos x.', 'Su [0, 1]: f′ è continua su un intervallo chiuso e limitato, quindi per Weierstrass è limitata. Sì.', 'Se vuoi un numero: |f′| ≤ 3 + 4 + 1 = 8.', 'Su [1, +∞[: f′ → +∞. No.'], 'Sì sul primo, no sul secondo.'],
 ['p', 'Regola pronta: f con derivata <b>continua</b> su [a, b] chiuso e limitato è sempre lipschitziana lì. I guai arrivano solo da estremi esclusi, punti a tangente verticale o intervalli infiniti.'],
 ['h', '|x|: lipschitziana senza essere derivabile'],
 ['f', '||x| − |y|| ≤ |x − y|  per ogni x, y', [['L', '1']]],
 ['passi', 'Perché', [['stesso segno: ||x| − |y|| = |x − y|', 'uguaglianza'], ['x ≥ 0 e y < 0:  a sinistra |x + y|, a destra x − y', 'perché |y| = −y'], ['se x + y ≥ 0:  x + y ≤ x − y', 'vero, perché y ≤ 0'], ['se x + y < 0:  −x − y ≤ x − y', 'vero, perché x ≥ 0']]],
 ['fig', figVal(), 'Segmenti sullo stesso lato: pendenza ±1. A cavallo dello 0: meno ripidi.'],
 ['p', 'Quindi lipschitziana sta <b>in mezzo</b>: più che continua, ma non per forza derivabile.'],
 ['es', 'pezzi e angoli (costruito)', 'f(x) = |x² − 4| su [0, 3].', ['||x² − 4| − |y² − 4|| ≤ |x² − y²|, per la disuguaglianza qui sopra.', '|x² − y²| = |x + y||x − y| ≤ 6|x − y|.'], 'Lipschitziana con L = 6, anche se in 2 ha un angolo.'],
 ['int', 'Lo stesso trucco vale sempre: se f è lipschitziana con costante L, anche |f| lo è, con la stessa L. E la somma di due lipschitziane lo è, con L₁ + L₂.'],
 ['err', 'Pensare che f non derivabile implichi non lipschitziana. Bisogna distinguere: un <b>angolo</b> va bene, una <b>tangente verticale</b> no.'],
 ['ricorda', ['Il significato con le pendenze.', 'Weierstrass su f′.', 'Perché su [1, +∞[ cambia tutto.', 'La dimostrazione per |x|.', 'Angolo sì, tangente verticale no.']],
 ['prova', [['∛x su [−1, 1]?', 'No: tangente verticale in 0.'], ['|x − 3| + |x|: una L?', '2.'], ['x³ su [−10, 10]?', 'Sì: derivata continua su un chiuso e limitato. L = 300.']]]
] },

'l64-1': { domanda: 'Come trovi la costante migliore in una disuguaglianza?', pezzi: [
 ['p', 'Una disuguaglianza con una costante c davanti è un prestito: quanto puoi chiedere senza che diventi falsa? Schema: <b>isola c</b>, poi guarda sup o inf di quello che resta.'],
 ['tab', ['dopo aver isolato', 'c migliore', 'esiste se'], [['g(x) ≤ c per ogni x', 'sup g, la più piccola', 'g è limitata dall’alto'], ['g(x) ≥ c per ogni x', 'inf g, la più grande', 'g è limitata dal basso (e inf > 0 se vuoi c > 0)']]],
 ['p', 'Si divide per x, quindi x = 0 si controlla a parte; e per x > 0 il verso non cambia.'],
 ['es', 'non esiste (da lezione)', 'x/(x + 1) ≤ c·x²/(2x + 3) per ogni x ≥ 0.', ['x > 0: divido, (2x + 3)/(x(x + 1)) ≤ c.', 'Per x → 0⁺ il primo membro va a +∞.'], 'Nessuna c va bene. Si vedeva: vicino a 0 a sinistra c’è circa x, a destra circa x², molto più piccolo.'],
 ['es', 'esiste (da lezione)', 'x/(x + 1) ≥ c·x/(2x + 3) per ogni x ≥ 0.', ['x > 0: c ≤ g(x) = (2x + 3)/(x + 1).', 'g′ = −1/(x + 1)² < 0: scende da 3 verso 2.', 'inf g = 2, non raggiunto.'], 'c = 2. Va bene <b>anche se</b> l’inf non è un minimo: 2 < g(x) per ogni x.'],
 ['fig', figCost(), 'Le c buone sono tutte le altezze sotto la curva: la più alta è 2.'],
 ['h', 'Quando isolare porta a una derivata brutta'],
 ['p', 'arctg x ≥ c·x/(x + 1) per ogni x ≥ 0. Invece di studiare il rapporto, la prof fa in due tempi: <b>prima un limite dal limite, poi una verifica</b>.'],
 ['passi', 'Due tempi', [['arctg x/x ≥ c/(x + 1)', 'x > 0'], ['per x → 0⁺:  1 ≥ c', 'nessuna c più grande di 1 può andare'], ['provo c = 1:  f(x) = arctg x − x/(x + 1)', 'devo mostrare f ≥ 0'], ['f(0) = 0,  f′ = 1/(1 + x²) − 1/(x + 1)² = 2x/((1 + x²)(x + 1)²) ≥ 0', 'sale da 0'], ['quindi c = 1 va bene', 'ed è la migliore']]],
 ['idea', 'Il limite ti dà un <b>candidato</b>. Se la verifica riesce, hai finito senza aver mai studiato il rapporto. Se fallisce, la costante è più piccola e devi cercarla altrove.'],
 ['es', 'il candidato fallisce (costruito)', 'x² + 1 ≥ c·x per ogni x > 0.', ['Per x → 0⁺ e x → +∞ il rapporto (x² + 1)/x va a +∞: nessun vincolo.', 'g(x) = x + 1/x, g′ = 1 − 1/x²: minimo in 1.'], 'c = 2: qui decide un punto interno, non un limite.'],
 ['err', 'Confondere «migliore»: con c a destra di ≤ è la più <b>piccola</b>, con c a destra di ≥ è la più <b>grande</b>. È sempre quella che rende la disuguaglianza più difficile da soddisfare.'],
 ['ricorda', ['Isola, poi sup o inf.', 'x = 0 a parte.', 'L’inf può non essere raggiunto.', 'Il metodo in due tempi.', 'Quale delle due è la migliore.']],
 ['prova', [['sen x ≤ c·x per x ≥ 0?', 'c = 1.'], ['x² ≤ c·x per ogni x ≥ 0?', 'Nessuna.'], ['x² ≤ c·x per x in [0, 5]?', 'c = 5.']]]
] },

'l64-2': { domanda: 'Come studi x_n se sai solo che f(x_n) = n?', pezzi: [
 ['p', 'x³ − x = n: chi è x_n? Una formula comoda non c’è. Ma puoi dire quanto è grande: per x grande, −x è una briciola rispetto a x³, quindi x_n deve somigliare a <b>∛n</b>. Il lavoro è trasformare «somiglia» in una dimostrazione.'],
 ['p', '<b>Prima: x_n esiste ed è unica.</b> f(x) = x³ − x sale fino a −1/√3, dove vale 2/(3√3) (circa 0,385), scende fino a 1/√3, poi sale a +∞. Per n ≥ 1 l’altezza n sta sopra la gobba: una sola soluzione, nel tratto dopo 1/√3.'],
 ['fig', figXn(), 'Le altezze sono confrontabili perché lì f è strettamente crescente (qui n = 12).'],
 ['p', '<b>Poi: la stringo.</b> Voglio ∛n − 1 ≤ x_n ≤ ∛n + 1. Dove f è crescente, confrontare i punti è come confrontare le altezze: basta vedere che f(∛n − 1) ≤ n ≤ f(∛n + 1).'],
 ['passi', 'I due conti', [['f(∛n + 1) = n + 3n^{2/3} + 2n^{1/3}', 'i due 1 si cancellano'], ['> n', 'ho aggiunto roba positiva'], ['f(∛n − 1) = n − 3n^{2/3} + 2n^{1/3}', 'stesso conto con i segni'], ['< n', 'perché 3n^{2/3} > 2n^{1/3} per n ≥ 1']]],
 ['p', 'Serve che anche ∛n − 1 stia nella zona crescente, cioè dopo 1/√3: con n ≥ 9 siamo tranquilli.'],
 ['f', '1 − 1/∛n ≤ x_n/∛n ≤ 1 + 1/∛n  ⟹  x_n/∛n → 1', [['carabinieri', 'i due lati tendono a 1'], ['si scrive', 'x_n ~ ∛n']]],
 ['tab', ['α', 'limite di x_n/n^α'], [['α < 1/3', '+∞'], ['α = 1/3', '1'], ['α > 1/3', '0']]],
 ['p', 'Lo schema in quattro mosse: esistenza e unicità; <b>indovina</b> tenendo il termine dominante; <b>incastra</b> usando la monotonia; concludi con i carabinieri.'],
 ['es', 'stesso schema (costruito)', 'x_n > 0 con x_n² + x_n = n.', ['f(x) = x² + x è strettamente crescente per x ≥ 0: x_n è unica.', 'Indovino √n.', 'f(√n) = n + √n > n, quindi x_n < √n.', 'f(√n − 1) = n − √n < n, quindi x_n > √n − 1.'], 'x_n/√n → 1. Controllo: x_n = (−1 + √(1 + 4n))/2, e torna.'],
 ['int', 'C’è anche una via diretta: x_n → +∞, e dividendo x_n³ − x_n = n per x_n³ trovi n/x_n³ = 1 − 1/x_n² → 1. Quindi x_n³/n → 1 e x_n/∛n → 1. Utile come controllo; la stima con i «±1» dice però di più, cioè quanto è vicina.'],
 ['err', 'Scrivere «x_n³ ~ n perché trascuro x_n» e fermarsi. È l’idea giusta ma non è la prova: va giustificata con l’incastro o con la divisione.'],
 ['ricorda', ['Le quattro mosse.', 'Perché serve n sopra la gobba.', 'I due conti con ∛n ± 1.', 'Dove si usa la monotonia.', 'La tabella in α.']],
 ['prova', [['x_n⁵ + x_n = n: come cresce?', 'Come n^{1/5}.'], ['e^{x_n} + x_n = n?', 'Come log n.'], ['Σ 1/x_n con x_n ~ ∛n?', 'Diverge: esponente 1/3.']]]
] },

'l65-1': { domanda: 'Perché e^x e log(1 + x) sono davvero uguali alla loro serie?', pezzi: [
 ['p', 'Il polinomio di Taylor di grado n è una somma parziale: S_n(x). Tenendo x <b>fermo</b> e facendo crescere n, arriva proprio a f(x)? Arriva se e solo se il <b>resto</b> va a 0. Quindi tutto sta nel resto di Lagrange.'],
 ['f', 'f(x) = S_n(x) + R_n(x),   R_n(x) = f^{(n + 1)}(c)·x^{n + 1}/(n + 1)!', [['c', 'sta fra 0 e x, e dipende da n: non puoi trattarlo come fisso'], ['x', 'fisso'], ['n', 'è lui che va a +∞']]],
 ['h', 'e^x, per ogni x'],
 ['passi', 'Il resto va a 0', [['R_n = e^c·x^{n + 1}/(n + 1)!', 'tutte le derivate sono e^x'], ['|R_n| ≤ e^{|x|}·|x|^{n + 1}/(n + 1)!', 'c sta fra 0 e x, quindi e^c ≤ e^{|x|}: ho eliminato c'], ['→ 0', 'il fattoriale batte le potenze']]],
 ['f', 'e^x = Σ_{k=0}^{∞} x^k/k!  per ogni x ∈ ℝ', [['x = 1', 'e = 1 + 1 + 1/2 + 1/6 + …']]],
 ['fig', figExpS(), 'Più termini, più a lungo le due curve restano incollate.'],
 ['h', 'log(1 + x), per 0 ≤ x ≤ 1'],
 ['passi', 'Il resto va a 0', [['f^{(k)}(x) = (−1)^{k + 1}(k − 1)!/(1 + x)^k', 'per induzione'], ['R_n = (−1)^n·x^{n + 1}/((n + 1)(1 + c)^{n + 1})', 'n!/(n + 1)! = 1/(n + 1)'], ['|R_n| ≤ x^{n + 1}/(n + 1) ≤ 1/(n + 1) → 0', 'c ≥ 0, quindi 1 + c ≥ 1; e x ≤ 1']]],
 ['f', 'log(1 + x) = Σ_{k=1}^{∞} (−1)^{k + 1}·x^k/k  per 0 ≤ x ≤ 1', [['x = 1', 'log 2 = 1 − 1/2 + 1/3 − 1/4 + …']]],
 ['slide', 'Lezione 65, p. 2: nella riga finale la serie del logaritmo è scritta con (−1)^n. Il primo termine verrebbe −x. Il segno giusto è <b>(−1)^{n + 1}</b>, come nelle righe sopra.'],
 ['es', 'quanti termini (costruito)', 'log 2 con errore sotto 1/100 usando la serie.', ['|R_n| ≤ 1/(n + 1).', 'Voglio 1/(n + 1) < 1/100, cioè n + 1 > 100.'], 'Con questa stima servono 100 termini: la serie è giusta ma lentissima.'],
 ['p', 'E per x > 1? I termini x^k/k non vanno a 0: la serie non converge, anche se log(1 + x) esiste. La serie e la funzione coincidono <b>solo dove dimostri</b> che il resto va a 0.'],
 ['int', 'La formula vale anche per −1 < x < 0, ma con questo resto la stima non basta per tutti gli x: 1 + c è minore di 1 e può rovinare il conto. A lezione ci si ferma a [0, 1].'],
 ['err', 'Dire «il resto è o(x^n), quindi va a 0». Quello è per x → 0 con n fisso. Qui x è fisso e n → ∞: è un altro limite.'],
 ['ricorda', ['Resto a 0 = serie uguale alla funzione.', 'Come si elimina c in e^x.', 'Le derivate di log(1 + x).', 'Dove si usa 0 ≤ x ≤ 1.', 'La differenza fra x → 0 e n → ∞.']],
 ['prova', [['Σ_{k=0}^{∞} 2^k/k! = ?', 'e².'], ['Σ_{k=0}^{∞} (−1)^k/k! = ?', '1/e.'], ['Perché per sen x è ancora più facile?', 'Le derivate sono limitate da 1.']]]
] },

'l65-2': { domanda: 'Quanto fa la derivata di ∛x per x negativo, e come controlli la monotonia per Leibniz?', pezzi: [
 ['p', 'Due esercizi che c’entrano poco fra loro, ma con lo stesso avviso: attento a <b>quando</b> puoi scrivere una radice come potenza.'],
 ['h', '1. Derivata di ∛x'],
 ['p', '∛x esiste anche per x < 0: ∛(−8) = −2. La potenza x^{1/3} invece si definisce per x > 0. Quindi, per x < 0, la regola delle potenze non è giustificata: si fa il rapporto incrementale.'],
 ['passi', 'x ≠ 0', [['(∛(x + h) − ∛x)/h', 'uso A³ − B³ = (A − B)(A² + AB + B²)'], ['= 1/((∛(x + h))² + ∛(x + h)·∛x + (∛x)²)', 'in alto resta (x + h) − x = h, che si semplifica'], ['→ 1/(3(∛x)²)', 'per h → 0']]],
 ['fig', figCbrt(), 'Funzione dispari, sempre crescente. In 0 la derivata non esiste finita.'],
 ['p', '(∛x)² è positivo anche per x < 0. Scriverlo x^{2/3} va bene solo per x > 0. Esempio: f′(−8) = 1/(3·4) = 1/12.'],
 ['h', '2. Leibniz con una monotonia non ovvia'],
 ['p', '<b>Σ (−1)^n/(∛n − 2·⁵√n)</b>, da n = 1000. Il termine è positivo e va a 0: tutto facile tranne «decresce». Al denominatore c’è una <b>differenza</b> di due cose crescenti, e quella potrebbe fare qualsiasi cosa.'],
 ['passi', 'Passo alla funzione', [['f(x) = 1/(∛x − 2·⁵√x)', 'al posto di n metto x'], ['f′ = −(1/(∛x − 2·⁵√x)²)·(1/(3x^{2/3}) − 2/(5x^{4/5}))', 'qui x > 0: le potenze vanno bene'], ['la parentesi è (x^{4/5}/3 − 2x^{2/3}/5)/(x^{2/3}·x^{4/5})', 'denominatore comune'], ['il numeratore → +∞, perché 4/5 > 2/3', 'quindi da un certo x₀ in poi è positivo'], ['f′ < 0 da x₀ in poi', 'decrescente: Leibniz si applica']]],
 ['int', 'Con i conti: la parentesi è positiva quando x^{2/15} > 6/5, cioè x > 3,93 circa. E il denominatore ∛x − 2·⁵√x è positivo per x > 2^{15/2}, circa 181. Quindi da 1000 è tutto a posto.'],
 ['es', 'stesso controllo (costruito)', 'Σ (−1)^n·log n/n è convergente?', ['log n/n ≥ 0 e → 0.', 'f(x) = log x/x: f′ = (1 − log x)/x² < 0 per x > e.', 'Decresce da n = 3.'], 'Sì, per Leibniz. Non assolutamente, perché log n/n ≥ 1/n.'],
 ['idea', 'Basta che decresca <b>da un certo punto in poi</b>: i primi termini, essendo in numero finito, non cambiano la convergenza. Per questo non serve trovare x₀.'],
 ['err', 'Dire «va a 0, quindi decresce». Una successione può andare a 0 oscillando: la monotonia va dimostrata.'],
 ['ricorda', ['Potenza solo per x > 0.', 'La differenza di cubi.', 'La derivata con (∛x)².', 'Passare dalla successione alla funzione.', 'Definitivamente basta.']],
 ['prova', [['Derivata di ∛x in −1?', '1/3.'], ['∛x è derivabile in 0?', 'No: rapporto incrementale → +∞.'], ['Quali tre ipotesi controlli per Leibniz?', 'Termini ≥ 0, limite 0, decrescenza (definitiva).']]]
] },

'l65-3': { domanda: 'Come decidi se converge Σ 1/x_n^α quando x_n è nascosto in un’equazione?', pezzi: [
 ['p', 'Metti insieme due lezioni: prima capisci come cresce x_n (lezione 64), poi confronti la serie con una Σ 1/n^p che conosci.'],
 ['p', 'L’equazione è <b>x³ − x·sen x = n</b>. Il seno disturba, ma vale al più 1: per x ≥ 0 hai <b>x³ − x ≤ f(x) ≤ x³ + x</b>. Due funzioni tranquille che stringono quella ballerina.'],
 ['fig', figXsen(), 'f è chiusa fra le due cubiche, per x ≥ 0.'],
 ['passi', '1. Per n grande c’è una sola soluzione', [['f → +∞ a +∞,  f → −∞ a −∞', 'confronto con x³ − x'], ['f′ = 3x² − sen x − x·cos x ≥ 3x² − 1 − |x| → +∞', 'quindi f′ > 0 per x ≥ x* e per x molto negativo'], ['su ]−∞, x*] f ha un massimo M', 'Weierstrass generalizzato: va a −∞ e x* è incluso'], ['n > M ⟹ nessuna soluzione prima di x*, una sola dopo', 'dopo x* è strettamente crescente e va a +∞']]],
 ['p', 'Nota l’idea: la zona confusa in mezzo <b>non la studi</b>. Dici solo che ha un’altezza massima M, e prendi n più alto.'],
 ['passi', '2. Incastro: ∛n − 1 ≤ x_n ≤ ∛n + 1', [['f(∛n + 1) ≥ (∛n + 1)³ − (∛n + 1) > n', 'uso x³ − x, conto già fatto nella lezione 64'], ['f(∛n − 1) ≤ (∛n − 1)³ + (∛n − 1)', 'uso x³ + x'], ['= n − 3n^{2/3} + 4n^{1/3} − 2', 'sviluppo'], ['≤ n per n grande', '−3n^{2/3} domina: la correzione va a −∞']]],
 ['p', 'Quindi x_n/∛n → 1. <b>3. La serie:</b> 1/x_n^α ~ 1/n^{α/3}, e per confronto asintotico converge se e solo se α/3 > 1.'],
 ['f', 'Σ 1/x_n^α converge ⟺ α > 3', [['α = 3', 'diverge: si comporta come Σ 1/n']]],
 ['es', 'stesso percorso (costruito)', 'x_n > 0 con x_n² + x_n·cos x_n = n. Per quali α converge Σ 1/x_n^α?', ['x² − x ≤ f(x) ≤ x² + x per x ≥ 0.', 'f′ = 2x + cos x − x·sen x ≥ x − 1 → +∞: per n grande x_n è unica.', 'f(√n − 1) ≤ n − √n ≤ n;  f(√n + 1) ≥ n + √n ≥ n. Quindi x_n ~ √n.', '1/x_n^α ~ 1/n^{α/2}.'], 'α > 2.'],
 ['err', 'Usare per i due versi la stessa stima. Per dire che f(∛n + 1) è <b>grande</b> serve una stima dal basso (x³ − x); per dire che f(∛n − 1) è <b>piccola</b> ne serve una dall’alto (x³ + x).'],
 ['ricorda', ['La doppia stima con ±x.', 'Il massimo M della zona confusa.', 'Quale stima per quale verso.', 'x_n ~ ∛n.', 'α/3 > 1.']],
 ['prova', [['Σ 1/x_n⁴ converge?', 'Sì: esponente 4/3.'], ['Σ (−1)^n/x_n?', 'Sì, per Leibniz: x_n cresce con n e va a +∞.'], ['Perché x_n cresce con n?', 'f è strettamente crescente dopo x*: altezze più alte, punti più a destra.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
