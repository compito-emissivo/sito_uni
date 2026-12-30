/* Teoria del Blocco 8 di Analisi, terza parte · lezioni 56, 57 e 66 della prof.ssa Ghisi (zeri generalizzato, Rolle, Cauchy, Lagrange, resto di Lagrange, dimostrazioni di De L'Hôpital e Taylor).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b8_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function pal(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + c + '"/>'; }
function figOnde() { function f(x) { return M.sin(1.6 * x) * (0.5 + 0.13 * x) + 0.1; } var q = [], k, x, z = []; for (k = 0; k < 3; k++) { x = (M.PI / 2 + 2 * k * M.PI) / 1.6; q.push([x, f(x), C.ok, 0, 5]); x = (1.5 * M.PI + 2 * k * M.PI) / 1.6; q.push([x, f(x), C.d, 0, 5]); } for (x = 0.5; x < 11.3; x += 0.002) if (f(x) * f(x + 0.002) < 0) z.push([x, 0, C.s, 0, 4.5]); return G({ h: 210, alt: 'La funzione è positiva nei punti b_n e negativa nei punti a_n: fra un punto e il successivo passa per zero.', x: [-0.5, 12.4], y: [-2.7, 2.9], curve: [{ f: f, da: 0, a: 11.4, c: C.p, w: 2.5 }], punti: q.concat(z), testi: [[0.6, 2.35, 'nei b_n è positiva', { c: C.ok, b: 1 }], [0.6, -2.4, 'negli a_n è negativa', { c: C.d, b: 1 }]] }); }
function figLag() { function f(x) { return 0.6 + 0.5 * x + 0.75 * M.sin(1.45 * x); } var a = 0.4, b = 4, m = (f(b) - f(a)) / (b - a), c = [], x; function d(t) { return 0.5 + 0.75 * 1.45 * M.cos(1.45 * t) - m; } for (x = a; x < b; x += 0.001) if (d(x) * d(x + 0.001) < 0) c.push(x); return G({ h: 215, alt: 'La corda che unisce gli estremi del grafico e le tangenti parallele alla corda.', x: [-0.5, 4.9], y: [-0.7, 3.7], seg: [[a, f(a), b, f(b), C.s]].concat(c.map(function (t) { return [t - 0.6, f(t) - 0.6 * m, t + 0.6, f(t) + 0.6 * m, C.ok]; }), c.map(function (t) { return [t, 0, t, f(t), C.mu, 1]; }), [[a, 0, a, f(a), C.mu, 1], [b, 0, b, f(b), C.mu, 1]]), curve: [{ f: f, da: a, a: b, c: C.p, w: 3 }], punti: c.map(function (t) { return [t, f(t), C.ok, 0, 5]; }).concat([[a, f(a), C.s, 0, 5], [b, f(b), C.s, 0, 5]]), testi: [[a - 0.07, -0.45, 'a', { b: 1 }], [b - 0.07, -0.45, 'b', { b: 1 }]].concat(c.map(function (t) { return [t - 0.07, -0.45, 'c', { c: C.ok, b: 1 }]; }), [[0.3, 3, 'tangenti parallele alla corda', { c: C.ok, g: 13 }]]) }); }
function figResto() { return G({ h: 210, alt: 'Il seno, la retta x e la cubica x meno x al cubo su 6: la cubica resta vicina più a lungo.', x: [-0.4, 3.6], y: [-0.7, 2.6], curve: [{ f: function (x) { return x; }, da: 0, a: 2.35, c: C.d, w: 2 }, { f: function (x) { return x - x * x * x / 6; }, da: 0, a: 2.72, c: C.s, w: 2 }, { f: M.sin, da: 0, a: 3.3, c: C.p, w: 3 }], seg: [[1.6, M.sin(1.6), 1.6, 1.6, C.ok]], testi: [[2.05, 1.65, 'y = x', { c: C.d, b: 1 }], [1.25, 0.35, 'x − x³/6', { c: C.s, b: 1 }], [2.72, 0.75, 'sen x', { c: C.p, b: 1 }], [0.2, 1.7, 'errore', { c: C.ok, b: 1 }]], fre: [[0.98, 1.72, 1.52, 1.35, C.ok]] }); }
function figExp() { function p(x) { return 1 + x + x * x / 2 + x * x * x / 6; } return G({ h: 210, alt: 'La curva di e alla x sta sempre sopra il suo polinomio di terzo grado e lo tocca in zero.', x: [-3.6, 2.2], y: [-1.9, 5.4], curve: [{ f: p, da: -3.05, a: 1.75, c: C.s, w: 2.5 }, { f: M.exp, da: -3.4, a: 1.63, c: C.p, w: 3 }], punti: [[0, 1, C.ok, 0, 5]], testi: [[-2, 1.3, 'e^x', { c: C.p, b: 1 }], [-2.3, -1.4, 'grado 3', { c: C.s, b: 1 }], [-3.3, 3.6, 'resto = e^c·x⁴/24 ≥ 0', { c: C.ok, g: 13 }]] }); }
function figCx() { var h = L(20, 60, 314, 60, C.mu, 2) + pal(60, 60, C.s) + pal(140, 60, C.ok) + pal(270, 60, C.p) + s(60, 90, 'x₀', { a: 'middle', b: 1, c: C.s }) + s(140, 90, 'c_x', { a: 'middle', b: 1, c: C.ok }) + s(270, 90, 'x', { a: 'middle', b: 1, c: C.p }) + L(256, 36, 200, 36, C.p, 2) + L(200, 36, 208, 31, C.p, 2) + L(200, 36, 208, 41, C.p, 2) + s(262, 22, 'x va verso x₀', { a: 'middle', c: C.p, g: 13 }) + s(167, 120, 'c_x è in mezzo: deve andarci anche lui', { a: 'middle', c: C.ok, g: 13.5 }); return T.svg(334, 132, 'Sulla retta: x zero, c x in mezzo e x. Se x si avvicina a x zero, anche c x è costretto ad avvicinarsi.', h); }
function figCatena() { var h = L(20, 56, 314, 56, C.mu, 2), n = [['0', 40, C.s], ['c₃', 100, C.ok], ['c₂', 160, C.ok], ['c₁', 220, C.ok], ['x', 290, C.p]], i; for (i = 0; i < 5; i++) h += pal(n[i][1], 56, n[i][2]) + s(n[i][1], 86, n[i][0], { a: 'middle', b: 1, c: n[i][2] }); h += s(167, 28, 'ogni Cauchy trova un punto più vicino a 0', { a: 'middle', g: 13 }) + s(167, 116, 'l’ultimo è il c della formula', { a: 'middle', c: C.ok, b: 1 }); return T.svg(334, 128, 'Applicando Cauchy più volte si trovano punti c₁, c₂, c₃ sempre più vicini a zero, tutti fra zero e x.', h); }

SITO.teoria('analisi', 'b8', {
'l56': { filo: 'Una funzione che oscilla fra sopra e sotto l’asse ha <b>infiniti zeri</b>. Poi i tre teoremi che reggono tutto il calcolo differenziale: Rolle, Cauchy e Lagrange, che in fondo sono lo stesso teorema.' },
'l57': { filo: 'Lo sviluppo con o piccolo dice «l’errore è piccolo». Ma <b>quanto</b> piccolo? Con il resto di Lagrange puoi scrivere sen(1/10) con cinque cifre sicure, e dimostrare disuguaglianze che valgono per ogni x.' },
'l66': { filo: 'Qui si pagano i debiti: le <b>dimostrazioni</b> di De L’Hôpital e delle due formule di Taylor, usate per settimane sulla fiducia. L’attrezzo è sempre lo stesso, il teorema di Cauchy.' },

'l56-1': { domanda: 'Come dimostri che un’equazione ha infinite soluzioni?', pezzi: [
 ['p', 'Un’altalena che va avanti per sempre passa dal punto più basso infinite volte. Se trovi infiniti punti dove f è negativa e infiniti dove è positiva, sempre più lontani, in mezzo ci sono infiniti zeri.'],
 ['f', 'f: [a, +∞[ → ℝ continua,  a_n → +∞ con lim f(a_n) < 0,  b_n → +∞ con lim f(b_n) > 0  ⟹  esistono c_n → +∞ con f(c_n) = 0', [['i limiti', 'possono essere anche −∞ e +∞'], ['nome', 'teorema degli zeri generalizzato']]],
 ['fig', figOnde(), 'Fra un pallino rosa e uno verde c’è sempre un pallino giallo.'],
 ['passi', 'L’idea della dimostrazione', [['f(a_n) < 0 e f(b_n) > 0 definitivamente', 'permanenza del segno'], ['prendo un a_n grande, poi un b_n ancora più a destra', 'si può perché vanno tutti a +∞'], ['teorema degli zeri fra i due: uno zero', 'f è continua'], ['ricomincio più a destra', 'trovo un altro zero, e così via']]],
 ['p', 'La fatica vera è scegliere le successioni. Se c’è un seno, usa i punti dove vale 1, −1 o 0.'],
 ['tab', ['voglio', 'prendo x ='], [['sen x = 1', 'π/2 + 2nπ'], ['sen x = −1', '3π/2 + 2nπ'], ['cos x = 1', '2nπ'], ['cos x = −1', 'π + 2nπ']]],
 ['es', 'da lezione, con lo zero', 'x·sen x − arctg x = 0 ha infinite soluzioni.', ['In a_n = 3π/2 + 2nπ: f = −a_n − arctg a_n → −∞.', 'In b_n = π/2 + 2nπ: f = b_n − arctg b_n → +∞.', 'f è continua: teorema.'], 'Infinite soluzioni, che vanno a +∞.'],
 ['es', 'da lezione, con un valore diverso da 0', 'sen x − x/(1 + x²) = 1/2.', ['Non serve portare tutto a sinistra: confronta i limiti con 1/2.', 'In π/2 + 2nπ: f → 1, che è più di 1/2.', 'In 2nπ: f → 0, che è meno di 1/2.'], 'Infinite soluzioni.'],
 ['p', 'Lo stesso funziona con ogni L compreso fra −1 e 1. Con L > 1 o L < −1 no: per x grandi f sta vicinissima a sen x e non ci arriva.'],
 ['int', 'E per L = 1? A lezione resta come domanda. Per x > 0 si ha f(x) < 1 sempre, quindi nessuna soluzione. Ma per x < 0 il pezzo −x/(1 + x²) è positivo: dove sen x = 1 la f supera 1, dove sen x = 0 è vicina a 0. Quindi infinite soluzioni, che vanno a −∞. Per L = −1 è il contrario: infinite verso +∞.'],
 ['err', 'Prendere due successioni che danno lo stesso segno, per esempio nπ e 2nπ in x·sen x: vale sempre 0. Prima di scrivere, calcola f lungo tutte e due.'],
 ['ricorda', ['L’enunciato: due successioni, due segni.', 'L’idea della dimostrazione.', 'I quattro punti comodi di seno e coseno.', 'Come fai con L diverso da 0.', 'Perché |L| > 1 non va.']],
 ['prova', [['x·cos x = 100 ha infinite soluzioni?', 'Sì: 2nπ dà +∞, π + 2nπ dà −∞.'], ['sen x + 2 = 0?', 'Nessuna: è sempre ≥ 1.'], ['e^{−x} = sen x per x > 0?', 'Infinite: sen x − e^{−x} tende a 1 e a −1 lungo i punti comodi.']]]
] },

'l56-2': { domanda: 'Che cosa dicono Rolle, Cauchy e Lagrange?', pezzi: [
 ['p', 'Fai 100 km in un’ora. In almeno un istante il tachimetro segnava 100. Magari prima 80 e poi 130, ma per 100 ci sei passato. Questo è Lagrange: la velocità media è anche una velocità <b>istantanea</b>.'],
 ['h', 'Rolle: parti e torni alla stessa altezza'],
 ['f', 'f continua in [a, b], derivabile in ]a, b[, f(a) = f(b)  ⟹  esiste c in ]a, b[ con f′(c) = 0', [['c', 'almeno uno, interno']]],
 ['passi', 'Dimostrazione', [['f ha massimo e minimo in [a, b]', '(W)'], ['se stanno tutti e due agli estremi', 'valgono uguale, perché f(a) = f(b): f è costante e f′ = 0 ovunque'], ['altrimenti uno dei due è interno', 'lì f′ = 0, lezione 52']]],
 ['tab', ['togli', 'esempio senza c'], [['continua in b', 'f(x) = x su [0, 1[ e f(1) = 0'], ['derivabile', '|x| su [−1, 1]'], ['f(a) = f(b)', 'f(x) = x su [0, 1]']]],
 ['h', 'Cauchy: due funzioni insieme'],
 ['f', '(f(b) − f(a))·g′(c) = (g(b) − g(a))·f′(c)', [['ipotesi', 'f e g continue in [a, b] e derivabili in ]a, b['], ['se g′ ≠ 0 in ]a, b[', 'diventa (f(b) − f(a))/(g(b) − g(a)) = f′(c)/g′(c)'], ['stesso c', 'sopra e sotto: è questo il punto']]],
 ['passi', 'Dimostrazione: costruire una funzione da dare a Rolle', [['φ(x) = (f(b) − f(a))·g(x) − (g(b) − g(a))·f(x)', 'la derivata di φ è proprio la differenza fra i due lati della tesi'], ['φ(a) = φ(b)', 'φ(a) − φ(b) = (f(b) − f(a))(g(a) − g(b)) − (g(b) − g(a))(f(a) − f(b)) = 0'], ['Rolle: φ′(c) = 0', 'è la tesi'], ['se g′ ≠ 0 allora g(b) ≠ g(a)', 'altrimenti Rolle su g darebbe g′ = 0 da qualche parte. Quindi puoi dividere']]],
 ['h', 'Lagrange: Cauchy con g(x) = x'],
 ['f', 'esiste c in ]a, b[ con  (f(b) − f(a))/(b − a) = f′(c)', [['a sinistra', 'pendenza della corda'], ['a destra', 'pendenza della tangente in c']]],
 ['fig', figLag(), 'La tangente in c è parallela alla corda. Qui i c sono due.'],
 ['es', 'trovare c (costruito)', 'Lagrange per f(x) = x³ − x su [0, 2].', ['(f(2) − f(0))/2 = 6/2 = 3.', 'f′(c) = 3c² − 1 = 3, quindi c² = 4/3.', 'c = 2/√3, circa 1,155 (quello negativo è fuori).'], 'c = 2/√3. Di solito però c non si calcola: basta sapere che esiste.'],
 ['es', 'usarlo per una stima (costruito)', 'Dimostra che |sen b − sen a| ≤ |b − a|.', ['sen b − sen a = cos c·(b − a).', '|cos c| ≤ 1.'], 'Fatto, per ogni a e b.'],
 ['err', 'Dimostrare Cauchy dividendo due Lagrange. Verrebbero <b>due punti diversi</b>, uno per f e uno per g. Il valore di Cauchy è che il punto è lo stesso.'],
 ['ricorda', ['I tre enunciati con le ipotesi.', 'La dimostrazione di Rolle.', 'La funzione φ.', 'Perché g(b) ≠ g(a).', 'Il disegno di Lagrange.']],
 ['prova', [['f ha 4 zeri ed è derivabile: quanti zeri ha almeno f′?', '3, per Rolle fra zeri vicini.'], ['c di Lagrange per x² su [1, 5]?', '3: la media degli estremi.'], ['√x su [0, 1] si può?', 'Sì: basta derivabile dentro. c = 1/4.']]]
] },

'l57-1': { domanda: 'Di quanto sbagli se al posto di sen x scrivi x?', pezzi: [
 ['p', '«Circa» non basta a chi progetta un pezzo: serve sapere quanto è grande l’errore. Il resto di Peano, o(x^n), dice solo che va a 0 in fretta. Quello di Lagrange dà un <b>numero</b>.'],
 ['f', 'f(x) = P_n(x) + f^{(n+1)}(c)·(x − x₀)^{n+1}/(n + 1)!', [['P_n', 'il solito polinomio di Taylor di grado n e centro x₀'], ['il resto', 'è fatto come il termine successivo, ma con la derivata calcolata in c'], ['c', 'un punto fra x₀ e x: c’è, ma non sai qual è. Cambia con x']]],
 ['p', 'Con n = 0 diventa f(x) = f(x₀) + f′(c)(x − x₀): è Lagrange. Quindi Taylor-Lagrange è la sua versione a gradi alti.'],
 ['fig', figResto(), 'Più gradi usi, più a lungo l’errore resta piccolo.'],
 ['p', 'Come fai a usarlo se non conosci c? Non lo cerchi. <b>Stimi</b> la derivata nel caso peggiore, su tutto l’intervallo fra x₀ e x.'],
 ['es', 'sen(1/10), da lezione', 'Che errore fai con 1/10? E con 1/10 − 1/6000?', ['Prima: sen x = x − cos c·x³/6. Con |cos c| ≤ 1: errore ≤ (1/10)³/6 = 1/6000.', 'Seconda: sen x = x − x³/6 + cos c·x⁵/5!. Errore ≤ (1/10)⁵/120 = 1/12 000 000.'], 'Con due termini hai già più di sei decimali: 0,0998333.'],
 ['es', '√e con errore sotto 1/100, da lezione', 'e^{1/2} con il polinomio di grado 3.', ['e^x = 1 + x + x²/2 + x³/6 + e^c·x⁴/24, con c fra 0 e 1/2.', 'e^c ≤ e^{1/2} ≤ 3, abbondante ma facile.', 'Errore ≤ 3·(1/16)/24 = 1/128.'], '1 + 1/2 + 1/8 + 1/48 = 79/48, circa 1,6458. Il valore vero è circa 1,6487.'],
 ['passi', 'La procedura', [['scelgo f, centro x₀ e punto x', 'il centro dev’essere vicino a x, e lì le derivate devono essere facili'], ['scrivo il resto di grado n + 1', 'con c'], ['stimo |f^{(n+1)}(c)|', 'per seno e coseno ≤ 1; per e^x con x > 0 il massimo è in x'], ['se l’errore è troppo grande', 'aumento n e riprovo']]],
 ['es', 'un logaritmo (costruito)', 'log(1,2) con x − x²/2: che errore fai?', ['x = 0,2: 0,2 − 0,02 = 0,18.', 'Terza derivata di log(1 + x): 2/(1 + x)³. Resto: x³/(3(1 + c)³).', 'Con c > 0 è ≤ 0,008/3, circa 0,0027.'], 'log(1,2) sta fra 0,18 e 0,1827. Il valore vero è 0,1823.'],
 ['idea', 'Il segno del resto dà un’informazione in più: qui è positivo, quindi 0,18 è una stima per difetto.'],
 ['err', 'Usare Peano per un numero. «sen(1/10) = 1/10 + o(1/1000)» non vuol dire niente: o piccolo descrive un limite, non un punto fisso.'],
 ['ricorda', ['La formula con c.', 'Peano per i limiti, Lagrange per i numeri.', 'Il caso n = 0.', 'La stima per sen(1/10).', 'La procedura in quattro passi.']],
 ['prova', [['Errore di cos x con 1 − x²/2 in x = 0,1?', 'Al massimo (0,1)⁴/24.'], ['Perché ⁴ e non ³?', 'Il termine di grado 3 del coseno è 0: 1 − x²/2 è anche P₃.'], ['Si può dire quanto vale c?', 'No, solo dove sta.']]]
] },

'l57-2': { domanda: 'A che cos’altro servono Taylor-Lagrange, Lagrange e Cauchy?', pezzi: [
 ['h', '1. Disuguaglianze vere per ogni x'],
 ['p', 'Con Peano sai solo che cosa succede vicino a 0. Con Lagrange la formula è un’uguaglianza esatta: se il resto ha un segno, hai una disuguaglianza su tutto l’intervallo.'],
 ['es', 'da lezione', 'e^x ≥ 1 + x + x²/2 + x³/6 per ogni x reale.', ['e^x = 1 + x + x²/2 + x³/6 + e^c·x⁴/24.', 'e^c > 0 e x⁴ ≥ 0: il resto è ≥ 0.'], 'Vale su tutto ℝ, anche per x negativi.'],
 ['fig', figExp(), 'e^x non scende mai sotto il polinomio. Si toccano solo in 0.'],
 ['tab', ['disuguaglianza', 'resto', 'dove vale'], [['e^x ≥ x^n/n!', 'tutti i termini ≥ 0', 'x ≥ 0'], ['sen x ≥ x − x³/6', 'cos c·x⁵/120', 'in [0, π/2], dove cos c ≥ 0']]],
 ['p', 'La prima è comodissima: dice subito che e^x batte ogni potenza. E la parità conta: con un polinomio di grado <b>pari</b> il resto ha x con esponente dispari, quindi cambia segno con x.'],
 ['int', 'sen x ≥ x − x³/6 vale in realtà per ogni x ≥ 0. Si vede derivando più volte: g = sen x − x + x³/6 ha g″ = x − sen x ≥ 0, quindi g′ cresce da 0, quindi g cresce da 0.'],
 ['h', '2. Limiti con una differenza'],
 ['p', 'Se vedi f(a(x)) − f(b(x)), con la <b>stessa</b> f, Lagrange la trasforma in un prodotto: f′(c_x)·(a(x) − b(x)). Il punto c_x sta fra a(x) e b(x): se vanno tutti e due a ℓ, per i carabinieri ci va anche lui.'],
 ['es', 'da lezione', 'Limite per x → 0 di [log(3 + cos x) − log(3 + e^x + sen x)]/x.', ['Con f = log: numeratore = (1/c_x)·(cos x − e^x − sen x).', 'I due argomenti tendono a 4, quindi c_x → 4.', 'cos x − e^x − sen x = −2x + o(x).', 'Il quoziente tende a (1/4)·(−2).'], '−1/2'],
 ['es', 'con Cauchy, da lezione', 'Limite per x → 0 di [log(1 + sen x) − log(cos x)]/[sen(1 + sen x) − sen(cos x)].', ['Stessi argomenti sopra e sotto: 1 + sen x e cos x. Cauchy con f = log e g = sen.', 'Quoziente = f′(c_x)/g′(c_x) = (1/c_x)/cos c_x, con c_x → 1.'], '1/cos 1, circa 1,851.'],
 ['p', 'Con Taylor il secondo sarebbe stato pesante. Qui sono due righe.'],
 ['es', 'all’infinito (costruito)', 'Limite per x → +∞ di √x·(√(x + 6) − √x).', ['Lagrange con f = √: √(x + 6) − √x = 6/(2√c_x), con c_x fra x e x + 6.', '√x/√c_x → 1 per i carabinieri.'], '3'],
 ['slide', 'A p. 4 della lezione è scritto 3 + cos x ≤ c_x ≤ 3 + e^x + sen x. Vale per x > 0; per x < 0 vicino a 0 i due estremi si scambiano. Non cambia niente: basta dire che c_x sta <b>fra</b> i due.'],
 ['err', 'Usarlo quando dopo resta una forma indeterminata che dipende da c_x. Di c_x sai <b>dove</b> va, non <b>quanto in fretta</b>. Se ti serve la velocità, torna a Taylor.'],
 ['ricorda', ['Dal segno del resto alla disuguaglianza.', 'e^x ≥ x^n/n! e perché.', 'Lagrange nei limiti: che cosa fa c_x.', 'Quando serve Cauchy.', 'Il limite del metodo.']],
 ['prova', [['Limite per x → 0 di (e^{3x} − e^x)/x?', '2: e^c·2x/x con c → 0.'], ['cos x ≥ 1 − x²/2: resto di quale grado?', 'Fermandoti a grado 1: −cos c·x²/2 ≥ −x²/2.'], ['Limite per x → +∞ di log(x + 1) − log x?', '0: vale 1/c con c > x.']]]
] },

'l66-1': { domanda: 'Perché De L’Hôpital funziona?', pezzi: [
 ['p', 'Due auto partono insieme da 0. Se dopo pochissimo le velocità stanno in rapporto 3 a 1, anche le strade fatte stanno in rapporto 3 a 1. Partono da 0: conta solo quanto vanno veloci.'],
 ['f', 'f, g → 0 per x → x₀ ∈ ℝ,  f′/g′ → ℓ  ⟹  f/g → ℓ', [['vicino a x₀, x ≠ x₀', 'f e g derivabili e g′ ≠ 0'], ['ℓ', 'numero, +∞ oppure −∞'], ['in x₀', 'non serve nemmeno che f e g siano definite']]],
 ['passi', 'Dimostrazione, per x → x₀⁺', [['pongo f(x₀) = g(x₀) = 0', 'i limiti sono 0, quindi ora sono continue anche in x₀. Il limite non dipende dal valore in x₀'], ['f(x)/g(x) = (f(x) − f(x₀))/(g(x) − g(x₀))', 'ho sottratto zero'], ['= f′(c_x)/g′(c_x), con x₀ < c_x < x', 'teorema di Cauchy su [x₀, x]'], ['x → x₀ ⟹ c_x → x₀', 'è schiacciato in mezzo'], ['f′(c_x)/g′(c_x) → ℓ', 'per ipotesi quel limite esiste']]],
 ['fig', figCx(), 'c_x non lo conosci, ma non ha scelta.'],
 ['p', 'Poi si ripete da sinistra, con [x, x₀]. I due limiti sono uguali a ℓ, quindi il limite è ℓ. La divisione in due casi serve perché Cauchy vuole un intervallo.'],
 ['h', 'Ogni ipotesi ha un lavoro'],
 ['tab', ['ipotesi', 'dove si usa'], [['f, g → 0', 'per sottrarre f(x₀) e g(x₀) senza cambiare niente'], ['g′ ≠ 0', 'per dividere, e per avere g(x) ≠ 0'], ['f′/g′ ha limite', 'nell’ultima riga, per sapere dove va']]],
 ['h', 'Perché non vale al contrario'],
 ['p', 'Dal limite di f/g non puoi risalire a quello di f′/g′. I punti c_x sono <b>alcuni</b> punti vicino a x₀, non tutti: lungo i c_x il rapporto può tendere a ℓ e altrove oscillare.'],
 ['es', 'il controesempio (costruito)', 'f(x) = x²·cos(1/x), g(x) = sen x, x → 0.', ['f/g = (x/sen x)·x·cos(1/x) → 1·0 = 0.', 'f′/g′ = (2x·cos(1/x) + sen(1/x))/cos x: il primo pezzo va a 0, sen(1/x) oscilla.'], 'f/g → 0, ma f′/g′ non ha limite. De L’Hôpital qui non dice niente, e non dice «non esiste».'],
 ['int', 'E il caso ∞/∞? Il teorema vale anche lì, ma questa dimostrazione no: non puoi porre f(x₀) = 0. Se ne usa una più delicata, che a lezione non viene fatta.'],
 ['err', 'Usarlo quando non è 0/0. Limite per x → 0 di (x + 1)/(x + 2) = 1/2, ma le derivate darebbero 1. Senza f(x₀) = g(x₀) = 0 la seconda riga della dimostrazione salta.'],
 ['ricorda', ['L’enunciato con tutte le ipotesi.', 'Il trucco di sottrarre zero.', 'Dove entra Cauchy.', 'Perché c_x → x₀.', 'Perché il contrario è falso.']],
 ['prova', [['Perché serve Cauchy e non due Lagrange?', 'Il punto c deve essere lo stesso sopra e sotto.'], ['f′/g′ non ha limite: f/g non ha limite?', 'Non puoi dirlo.'], ['Limite per x → 0 di (e^x − 1)/sen x?', '1: e^x/cos x → 1.']]]
] },

'l66-2': { domanda: 'Da dove vengono le due formule di Taylor?', pezzi: [
 ['p', 'Il polinomio di Taylor è costruito per <b>imitare</b> f in 0: stesso valore, stessa derivata, stessa derivata seconda, fino alla n. Le due formule dicono quanto è buona l’imitazione.'],
 ['f', 'φ(x) = f(0) + f′(0)x + … + f^{(n)}(0)x^n/n!,  φ^{(k)}(0) = f^{(k)}(0) per k = 0, …, n', [['perché', 'derivando k volte e mettendo x = 0 resta solo il termine x^k: k!/k! = 1'], ['conseguenza', 'f − φ e le sue prime n derivate valgono 0 in 0']]],
 ['h', 'Resto di Peano: De L’Hôpital a ripetizione'],
 ['passi', 'Voglio (f(x) − φ(x))/x^n → 0', [['è 0/0', 'f(0) = φ(0)'], ['(f′ − φ′)/(n·x^{n−1})', 'ancora 0/0, perché f′(0) = φ′(0)'], ['… dopo n derivate: (f^{(n)}(x) − φ^{(n)}(x))/n!', 'il denominatore adesso è un numero'], ['→ (f^{(n)}(0) − φ^{(n)}(0))/n! = 0', 'fine: f = φ + o(x^n)']]],
 ['slide', 'L’ultimo passaggio, a p. 3, usa f^{(n)}(x) → f^{(n)}(0): serve che la derivata n-esima sia <b>continua</b> in 0, e nell’enunciato non è scritto. Se sai solo che esiste, ti fermi un passo prima: (f^{(n−1)}(x) − φ^{(n−1)}(x))/(n!·x) è 0/0, e tende a 0 per la <b>definizione</b> di derivata in 0.'],
 ['h', 'Resto di Lagrange: Cauchy a ripetizione'],
 ['passi', 'Con f derivabile n + 1 volte', [['(f(x) − φ(x))/x^{n+1}', 'sopra e sotto valgono 0 in 0: posso sottrarre zero'], ['= (f′(c₁) − φ′(c₁))/((n + 1)·c₁^n)', 'Cauchy fra 0 e x'], ['= (f″(c₂) − φ″(c₂))/((n + 1)·n·c₂^{n−1})', 'Cauchy fra 0 e c₁: anche f′ − φ′ vale 0 in 0'], ['… = f^{(n+1)}(c)/(n + 1)!', 'dopo n + 1 volte. φ ha grado n, quindi φ^{(n+1)} = 0']]],
 ['fig', figCatena(), 'Caso n = 2: tre passaggi, tre punti.'],
 ['p', 'Moltiplica per x^{n+1} e hai la formula. Le due dimostrazioni sono gemelle: una fa il limite, l’altra resta con un punto c.'],
 ['h', 'Il polinomio è unico'],
 ['f', 'P(x) + o(x^n) = Q(x) + o(x^n), P e Q di grado ≤ n  ⟹  P = Q', [['a che serve', 'comunque trovi lo sviluppo (sostituzioni, prodotti, trucchi), è quello di Taylor']]],
 ['passi', 'Perché', [['(a₀ − b₀) + (a₁ − b₁)x + … + o(x^n) = 0', 'faccio la differenza'], ['x → 0: a₀ = b₀', 'tutto il resto va a 0'], ['divido per x e rifaccio il limite: a₁ = b₁', 'e così via, un coefficiente alla volta']]],
 ['es', 'derivate gratis (costruito)', 'f(x) = x²·e^{3x}: quanto vale f^{(4)}(0), la derivata quarta?', ['e^{3x} = 1 + 3x + 9x²/2 + o(x²).', 'f(x) = x² + 3x³ + (9/2)x⁴ + o(x⁴).', 'Per l’unicità 9/2 = f^{(4)}(0)/4!.'], '24·9/2 = 108. Senza derivare quattro volte.'],
 ['err', 'Dimenticare che c dipende da x. Nella formula di Lagrange non puoi derivare il resto come se c fosse una costante.'],
 ['ricorda', ['Che cosa imita φ.', 'Peano: De L’Hôpital n volte.', 'Lagrange: Cauchy n + 1 volte.', 'Perché sparisce φ^{(n+1)}.', 'L’unicità e a che serve.']],
 ['prova', [['Perché φ^{(n+1)} = 0?', 'φ è un polinomio di grado al più n.'], ['f(x) = 2 + x − 5x³ + o(x³): f‴(0)?', '−30.'], ['Quale resto usi per un limite?', 'Peano.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
