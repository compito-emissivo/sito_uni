/* Teoria del Blocco 4 di Analisi, seconda parte · lezioni 25-27 della prof.ssa Ghisi (sen x/x, logaritmo contro potenza, sottosuccessioni, limiti che non esistono, f^g).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b4_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, PI = Math.PI;
function k(y) { return function () { return y; }; }
function figSettore() {
 var X = 40, Y = 210, R = 200, a = 0.72, c = Math.cos(a), n = Math.sin(a), t = Math.tan(a), h = '';
 h += '<path d="M' + X + ' ' + Y + ' L' + (X + R) + ' ' + Y + ' L' + (X + R) + ' ' + (Y - R * t) + ' Z" fill="' + C.d + '" fill-opacity=".12" stroke="' + C.d + '" stroke-width="2"/>';
 h += '<path d="M' + X + ' ' + Y + ' L' + (X + R) + ' ' + Y + ' A' + R + ' ' + R + ' 0 0 0 ' + (X + R * c) + ' ' + (Y - R * n) + ' Z" fill="' + C.ok + '" fill-opacity=".22" stroke="' + C.ok + '" stroke-width="3"/>';
 h += L(X + R * c, Y, X + R * c, Y - R * n, C.p, 3) + s(X + R * c - 8, Y - 50, 'sen x', { c: C.p, b: 1, a: 'end' }) + s(X + R + 8, Y - 80, 'tg x', { c: C.d, b: 1 }) + s(X + R * 0.955 - 34, Y - 92, 'x', { c: C.ok, b: 1 }) + s(X + 34, Y - 9, 'x', { c: C.ok, b: 1 });
 h += s(X - 6, Y + 18, 'O', { a: 'middle' }) + s(X + R * c, Y + 18, 'A', { a: 'middle' }) + s(X + R + 4, Y + 18, 'C', { a: 'middle' }) + s(X + R * c - 10, Y - R * n - 8, 'B', { a: 'middle' }) + s(X + R + 6, Y - R * t - 4, 'D');
 return T.svg(320, 236, 'Circonferenza di raggio 1: il segmento sen x, l’arco x e il segmento verticale tangente tg x; il settore sta dentro il triangolo OCD.', h);
}
function figLogRad() { return D.piano({ w: 330, h: 200, alt: 'Logaritmo di x fratto radice di x: sale fino a circa 0,74 e poi scende lentissimo verso zero.', x: [-6, 105], y: [-0.35, 1.05], nx: 'x', ny: '', tx: [[Math.exp(2), 'e²'], [50, '50'], [100, '100']], curve: [{ f: function (x) { return Math.log(x) / Math.sqrt(x); }, da: 0.8, a: 103, c: C.p }], testi: [[22, 0.8, '(log x)/√x', { c: C.p, b: 1 }], [46, 0.3, 'scende, ma con calma', { c: C.ok, b: 1 }]] }); }
function figCampioni() { var p = [], n; for (n = 0; n <= 6; n++) p.push([n, 0, C.d, 0, 5]); return D.piano({ w: 330, h: 170, alt: 'Seno di pi greco x: vale zero in ogni intero, ma fra un intero e l’altro oscilla.', x: [-0.4, 6.5], y: [-1.7, 1.7], nx: '', ny: '', curve: [{ f: function (x) { return Math.sin(PI * x); }, da: 0, a: 6.4, c: C.p }], punti: p, testi: [[0.9, 1.3, 'f(x) = sen(πx)', { c: C.p, b: 1 }], [2.7, -1.5, 'negli interi: sempre 0', { c: C.d, b: 1 }]] }); }
function figSotto() { var q = [], n; for (n = 0; n <= 14; n++) q.push([n, Math.round(Math.sin(n * PI / 2)), n % 2 === 0 ? C.ok : n % 4 === 1 ? C.s : C.d, 0, 5]); return D.piano({ w: 330, h: 180, alt: 'La successione seno di n pi mezzi: vale 0 sui pari, 1 sugli indici 4n più 1, meno 1 sugli indici 4n più 3.', x: [-0.8, 15], y: [-1.7, 1.8], nx: 'n', ny: '', punti: q, testi: [[5.4, 1.4, 'indici 4n + 1: sempre 1', { c: C.s, b: 1 }], [5.4, 0.28, 'pari: sempre 0', { c: C.ok, b: 1 }], [5.4, -1.5, 'indici 4n + 3: sempre −1', { c: C.d, b: 1 }]] }); }
function figCosUno() { var f = function (x) { return Math.cos(1 / x); }, a = [], n; for (n = 1; n <= 4; n++) { a.push([1 / (2 * PI * n), 1, C.s, 0, 4.5]); a.push([1 / (2 * PI * n + PI / 2), 0, C.d, 0, 4.5]); } return D.piano({ w: 330, h: 200, alt: 'Coseno di 1 su x vicino a zero oscilla infinite volte: punti dove vale 1 e punti dove vale 0, tutti verso l’origine.', x: [-0.012, 0.21], y: [-1.5, 1.7], nx: 'x', ny: '', ty: [[1, '1']], curve: [{ f: f, da: 0.036, a: 0.06, c: C.p, w: 1.5 }, { f: f, da: 0.06, a: 0.2, c: C.p, w: 2 }], punti: a, testi: [[0.085, 1.35, 'a_n: qui vale 1', { c: C.s, b: 1 }], [0.095, -1.42, 'b_n: qui vale 0', { c: C.d, b: 1 }]] }); }
function figSmorza() { var f = function (x) { return Math.sin(x) * Math.cos(1 / x); }, v = function (x) { return Math.abs(Math.sin(x)); }, m = function (x) { return -Math.abs(Math.sin(x)); }; return D.piano({ w: 330, h: 210, alt: 'Seno di x per coseno di 1 su x resta fra meno valore assoluto di sen x e valore assoluto di sen x.', x: [-0.55, 0.55], y: [-0.62, 0.62], nx: '', ny: '', curve: [{ f: v, da: -0.52, a: 0.52, c: C.ok, tr: 1, w: 2 }, { f: m, da: -0.52, a: 0.52, c: C.ok, tr: 1, w: 2 }, { f: f, da: 0.03, a: 0.1, c: C.p, w: 1.5 }, { f: f, da: 0.1, a: 0.52, c: C.p }, { f: f, da: -0.1, a: -0.03, c: C.p, w: 1.5 }, { f: f, da: -0.52, a: -0.1, c: C.p }], testi: [[0.05, 0.5, '|sen x|', { c: C.ok, b: 1 }], [0.05, -0.53, '−|sen x|', { c: C.ok, b: 1 }]] }); }
function figXx() { return D.piano({ w: 330, h: 200, alt: 'Grafico di x alla x: parte da 1, scende a circa 0,69 e risale passando per 1 in x uguale 1.', x: [-0.2, 1.8], y: [-0.3, 2.5], nx: 'x', ny: '', tx: [[1, '1']], ty: [[1, '1']], curve: [{ f: function (x) { return Math.pow(x, x); }, da: 0.0005, a: 1.7, c: C.p }], punti: [[0, 1, C.p, 1, 5]], seg: [[1, 0, 1, 1, C.mu, 1]], testi: [[0.75, 1.6, 'y = x^x', { c: C.p, b: 1 }], [0.1, 1.22, 'parte da 1', { c: C.ok, b: 1 }]] }); }
function figOscilla() { var f = function (x) { return Math.pow(2 + Math.cos(x * x), x); }, q = function (h) { return Math.sqrt(h * PI); }; return D.piano({ w: 330, h: 220, alt: 'La funzione 2 più coseno di x quadro, alla x: ha picchi sempre più alti su 3 alla x e torna ogni volta a 1.', x: [-0.25, 3.25], y: [-2, 19], nx: 'x', ny: '', curve: [{ f: function (x) { return Math.pow(3, x); }, da: 0, a: 2.65, c: C.ok, tr: 1, w: 2 }, { f: k(1), da: 0, a: 3.2, c: C.d, tr: 1, w: 2 }, { f: f, da: 0, a: 3.2, c: C.p }], punti: [[q(2), Math.pow(3, q(2)), C.ok, 0, 5], [q(1), 1, C.d, 0, 5], [q(3), 1, C.d, 0, 5]], testi: [[1.1, 15.6, 'a_n: tocca 3^x', { c: C.ok, b: 1 }], [1.35, 2.6, 'c_n: vale 1', { c: C.d, b: 1 }], [0.95, 6.5, '3^x', { c: C.ok }]] }); }
function figRadici() { return D.piano({ w: 330, h: 200, alt: 'Differenza di radici quadrate che tende a 1 mezzo e differenza di radici cubiche che tende a zero.', x: [-3, 62], y: [-0.25, 1.35], nx: 'x', ny: '', ty: [[0.5, '1/2']], curve: [{ f: k(0.5), da: 0, a: 60, c: C.mu, tr: 1, w: 1.5 }, { f: function (x) { return Math.sqrt(x * x + x) - Math.sqrt(x * x + 1); }, da: 1, a: 60, c: C.p }, { f: function (x) { return Math.cbrt(x * x + 2 * x) - Math.cbrt(x * x + 3); }, da: 1.5, a: 60, c: C.s }], testi: [[8, 0.75, 'radici quadrate: → 1/2', { c: C.p, b: 1 }], [14, 0.3, 'radici cubiche: → 0', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi', 'b4', {
'l25': { filo: 'La dimostrazione più bella del corso finora: sen x/x → 1 con due disuguaglianze e un’area. Poi lo slogan «la potenza batte il logaritmo», con le istruzioni per non usarlo a sproposito, e il teorema che riporta i limiti di successioni a quelli di funzioni.' },
'l26': { filo: 'Dimostrare che un limite <b>non</b> esiste è più facile di quanto sembri: basta trovare due strade che portano in due posti diversi. Dall’altra parte c’è il trucco del valore assoluto, per quando la funzione oscilla ma il limite c’è ed è 0.' },
'l27': { filo: 'Lezione di esercizi, tutti di tipo d’esame. Tre idee: f^g si riscrive sempre con l’esponenziale, le potenze che oscillano si smontano con le successioni, le differenze si trattano raccogliendo o razionalizzando.' },

'l25-1': { domanda: 'Come dimostri che sen x/x → 1 senza girare in tondo?', pezzi: [
 ['p', 'Con un disegno. Sulla circonferenza di raggio 1, un angolo di x radianti taglia un arco lungo <b>proprio x</b>. Il seno è il segmento verticale dentro, la tangente quello fuori. L’arco sta in mezzo. Quando l’angolo si chiude, i tre diventano indistinguibili.'],
 ['fig', figSettore(), 'Raggio 1. In verde l’arco e il settore, in blu il seno, in rosso la tangente e il triangolo grande OCD.'],
 ['f', 'sen x ≤ x ≤ tg x &nbsp; per 0 ≤ x < π/2', [['prima', 'vale per <b>ogni</b> x ≥ 0: oltre π/2 si ha sen x ≤ 1 < x'], ['seconda', 'serve x < π/2, dove la tangente esiste ed è ≥ 0'], ['radianti', 'indispensabili: in gradi il limite sarebbe π/180']]],
 ['h', 'Dalle disuguaglianze al limite'],
 ['passi', 'Per x → 0⁺', [['x ≤ sen x/cos x &nbsp; ⇒ &nbsp; x·cos x ≤ sen x', 'moltiplico per cos x > 0: il verso resta'], ['x·cos x ≤ sen x ≤ x', 'metto insieme'], ['cos x ≤ (sen x)/x ≤ 1', 'divido per x > 0'], ['cos x → 1', 'carabinieri: (sen x)/x → 1']]],
 ['p', 'Per x → 0⁻ non serve rifare niente: (sen x)/x è pari, perché numeratore e denominatore cambiano segno insieme. Il limite sinistro è uguale al destro.'],
 ['h', 'Le due disuguaglianze'],
 ['p', '<b>sen x ≤ x.</b> Il segmento verticale AB è la strada più corta da B all’asse. L’arco da B a C arriva anche lui all’asse, quindi è almeno altrettanto lungo.'],
 ['p', '<b>x ≤ tg x.</b> Si confrontano le aree. Il settore OCB sta dentro il triangolo OCD.'],
 ['passi', 'Con le aree', [['CD = tg x', 'i triangoli OAB e OCD sono simili: cos x : 1 = sen x : CD'], ['area di OCD = 1 · (tg x)/2', 'base OC = 1, altezza CD'], ['area del settore = x/2', 'proporzione: il cerchio intero, angolo 2π, ha area π'], ['x/2 ≤ (tg x)/2', 'il settore è contenuto nel triangolo']]],
 ['h', 'Il ragionamento che sembra giusto'],
 ['p', 'La prof prova prima con il triangolo piccolo OAB: la sua area è ≤ x/2 ed è anche ≤ (tg x)/2. Se ne conclude x/2 ≤ (tg x)/2? <b>No</b>. Da P ≤ Q e P ≤ R non sai niente su Q contro R. Anche 1 ≤ 5 e 1 ≤ 3.'],
 ['es', 'usare la catena per una stima (costruito)', 'Quanto può valere sen(0,1)?', ['x·cos x ≤ sen x ≤ x con x = 0,1.', 'cos 0,1 ≈ 0,9950.', 'Quindi 0,0995 ≤ sen(0,1) ≤ 0,1.'], 'Il valore vero è 0,09983. La catena dà già un errore sotto l’1%.'],
 ['err', 'Dimostrarlo con de l’Hôpital. Servirebbe la derivata di sen x, che si calcola <b>usando</b> questo limite: è un circolo vizioso.'],
 ['ricorda', ['Le due disuguaglianze e dove valgono.', 'Da lì ai carabinieri con cos x.', 'Perché basta il limite destro.', 'Il confronto fra settore e triangolo grande.', 'Perché il triangolo piccolo non basta.']],
 ['prova', [['Per x < 0 com’è sen x rispetto a x?', 'sen x ≥ x: la disuguaglianza si rovescia, per disparità.'], ['Quante soluzioni ha sen x = x?', 'Solo x = 0: fuori da 0 la disuguaglianza è stretta.'], ['Perché cos x → 1?', 'Il coseno è continuo e cos 0 = 1.']]]
] },

'l25-2': { domanda: 'Il logaritmo va a +∞. Quanto ci mette ad arrivare a 20?', pezzi: [
 ['p', 'log x = 20 quando x = e^{20}, quasi mezzo miliardo. Nel frattempo √x è già a 22 000. Il logaritmo cresce, ma così piano che qualunque potenza lo lascia indietro. Anche x^{0,01}, se aspetti abbastanza.'],
 ['f', fr('log x', 'x^b') + ' → 0 &nbsp; per x → +∞, per ogni b > 0', [['b', 'anche piccolissimo, ma positivo e fisso'], ['slogan', '«la potenza batte il logaritmo a +∞»']]],
 ['fig', figLogRad(), 'Con b = 1/2. Prima sale fino a circa 0,74, poi comincia a scendere: a x = 100 è ancora a 0,46.'],
 ['passi', 'Dimostrazione', [['y = log x → +∞, x = e^y', 'cambio variabile'], ['(log x)/x^b = y/(e^y)^b = y/(e^b)^y', 'scambio gli esponenti'], ['a = e^b > 1', 'perché b > 0'], ['a^y/y → +∞, quindi y/a^y → 0', 'lezione 23']]],
 ['p', 'Così la classifica completa per x → +∞, dal più lento, è: log x, poi x^b, poi a^x.'],
 ['h', 'Lo slogan parla di log x, non di log di qualunque cosa'],
 ['p', 'Tre limiti che si somigliano, tre risposte. Conta che cosa c’è <b>dentro</b>.'],
 ['tab', ['per x → +∞', 'dentro comanda', 'il log diventa', 'limite'], [['log(1 + x²)/x', 'x², potenza', '2·log x + …', '0'], ['log(1 + 2^x)/x', '2^x, esponenziale', 'x·log 2 + …', 'log 2'], ['log(1 + 2^{x²})/x', '2^{x²}', 'x²·log 2 + …', '+∞']]],
 ['passi', 'La tecnica, sul secondo', [['log(1 + 2^x) = log(2^x(1 + 1/2^x))', 'raccolgo chi comanda <b>dentro</b> il log'], ['= x·log 2 + log(1 + 1/2^x)', 'log di un prodotto = somma'], ['diviso x: log 2 + (1/x)·log(1 + 1/2^x) → log 2 + 0', 'il resto va a 0']]],
 ['h', 'Verso −∞'],
 ['p', 'log(x^{100})/x per x → −∞. Scrivere 100·log x è vietato: x è negativo. Due strade: x^{100} = |x|^{100}, quindi 100·log|x|; oppure y = −x → +∞, e viene −100·(log y)/y → 0.'],
 ['es', 'tutto insieme (costruito)', 'Calcola il limite per x → +∞ di log(x³ + e^{5x})/(2x + log x).', ['Dentro il log comanda e^{5x}: log = 5x + log(1 + x³/e^{5x}).', 'x³/e^{5x} → 0, quindi il secondo pezzo va a 0.', 'Raccolgo x: (5 + 0)/(2 + (log x)/x) → 5/2.'], '5/2.'],
 ['err', 'Spezzare log(A + B) in log A + log B. Non esiste. Si spezza il log di un <b>prodotto</b>: per questo prima raccogli.'],
 ['ricorda', ['L’enunciato con b > 0.', 'Il cambio y = log x e la base e^b.', 'I tre esempi e perché danno risultati diversi.', 'La tecnica di raccogliere dentro il logaritmo.', 'Che cosa fare con x negativo.']],
 ['prova', [['(log x)^5/x?', '0: è ((log x)/x^{1/5})^5.'], ['log(3x⁴ + 1)/log x?', '4: sopra log 3 + 4·log x + (quasi 0).'], ['log(log x)/log x?', '0: con y = log x è (log y)/y.']]]
] },

'l25-3': { domanda: 'n·sen(1/n) è una successione: posso usare i limiti notevoli delle funzioni?', pezzi: [
 ['p', 'Sì. 1/n → 0, e (sen x)/x → 1 per x → 0. La successione è come una serie di fotografie della funzione, scattate in punti che si avvicinano a 0. Se la funzione va a 1, anche le fotografie ci vanno.'],
 ['f', 'f(x) → L per x → x₀ &nbsp; e &nbsp; a_n → x₀ &nbsp; ⇒ &nbsp; f(a_n) → L', [['x₀, L', 'numeri oppure ±∞'], ['a_n', 'deve stare nel dominio di f, definitivamente'], ['condizione', 'definitivamente a_n <b>≠ x₀</b>, oppure f continua in x₀']]],
 ['slide', 'A lezione il teorema è scritto senza la condizione a_n ≠ x₀. Così com’è non è sempre vero. Controesempio: f(x) = 0 per x ≠ 0 e f(0) = 1, con a_n = 0 costante. f(x) → 0 per x → 0, a_n → 0, ma f(a_n) = 1. Negli esercizi non dà problemi (1/n non è mai 0, e se x₀ = ±∞ la condizione è automatica), ma se devi <b>enunciarlo</b> aggiungila.'],
 ['p', 'La dimostrazione incastra due definizioni. Dato ε, la funzione ti dà δ. Dato δ, la successione ti dà n₀. Da n₀ in poi a_n è nella finestra larga δ, è diverso da x₀, quindi f(a_n) è nella striscia alta ε.'],
 ['h', 'In pratica'],
 ['ul', ['arctg(n/(n + 1)) → arctg 1 = π/4: qui f è continua, basta sostituire.', 'n·sen(1/n) = sen(1/n)/(1/n) → 1.', 'n(ⁿ√3 − 1): scrivo 3^{1/n} = e^{(1/n)·log 3} e uso (e^x − 1)/x con x = (log 3)/n. Risultato: log 3.']],
 ['h', 'Al contrario non vale'],
 ['p', 'Sapere che f(n) → L non dice dove va f(x). Fra un intero e l’altro può succedere di tutto.'],
 ['fig', figCampioni(), 'Guardando solo gli interi diresti che il limite è 0. La funzione invece non ha limite.'],
 ['p', 'Se però <b>sai già</b> che f ha limite, allora puoi leggerlo su una successione qualunque. È il ragionamento che userai per calcolare certe costanti.'],
 ['es', 'riconoscere la funzione nascosta (costruito)', 'Calcola lim n²·(1 − cos(3/n)).', ['x = 3/n → 0, e n = 3/x, quindi n² = 9/x².', 'Diventa 9·(1 − cos x)/x².', '(1 − cos x)/x² → 1/2.'], '9/2.'],
 ['err', 'Usare il limite in 0 quando l’argomento non va a 0. n·sen n non ha niente a che fare con (sen x)/x: n → +∞, non 0. Controlla sempre dove va il pezzo che chiami x.'],
 ['idea', 'Nei limiti di successioni con 1/n dentro seno, esponenziale, logaritmo, poni subito x = 1/n. Diventa un esercizio sui limiti notevoli in 0⁺.'],
 ['ricorda', ['L’enunciato, con la condizione a_n ≠ x₀.', 'Il controesempio se manca.', 'L’incastro ε, δ, n₀.', 'n(ⁿ√3 − 1) → log 3.', 'Perché il viceversa è falso.']],
 ['prova', [['n·log(1 + 2/n)?', '2.'], ['e^{1/n²}?', '1: l’esponenziale è continuo.'], ['Se f(x) → 5 per x → +∞, dove va f(n!)?', 'A 5, perché n! → +∞.']]]
] },

'l26-1': { domanda: 'Se prendi un termine sì e uno no, il limite cambia?', pezzi: [
 ['p', 'No, se il limite c’era. Se tutta la fila va a 7, anche i termini pari vanno a 7. Ma se guardando i pari trovi 7 e guardando i dispari trovi 3, hai scoperto che la fila non andava da nessuna parte.'],
 ['f', 'a_{n_k} &nbsp; con &nbsp; n₀ < n₁ < n₂ < …', [['sottosuccessione', 'scelgo infiniti termini, mantenendo l’ordine'], ['n_k', 'gli indici scelti: strettamente crescenti, quindi n_k ≥ k e n_k → +∞'], ['esempi', 'a_{2n} (pari), a_{2n+1} (dispari), a_{n²}, a_{n!}']]],
 ['p', 'Per scriverla sostituisci l’indice ovunque. Se a_n = n², allora a_{2n} = (2n)² = 4n². Se a_n = 5^n, allora a_{2n+3} = 5^{2n+3}.'],
 ['h', 'Il teorema e la sua lettura al contrario'],
 ['f', 'a_n → ℓ &nbsp; ⇒ &nbsp; <b>ogni</b> sottosuccessione → ℓ', [['ℓ', 'finito o infinito'], ['perché', 'da n₀ in poi tutti i termini sono nella striscia, quindi anche quelli scelti']]],
 ['p', 'Letto al contrario è l’attrezzo che serve: <b>due sottosuccessioni con limiti diversi ⇒ la successione non ha limite.</b>'],
 ['passi', '(−1)^n non ha limite, in due righe', [['a_{2n} = 1 → 1', 'pari'], ['a_{2n+1} = −1 → −1', 'dispari'], ['1 ≠ −1', 'nessun limite']]],
 ['p', 'Con sen(nπ/2) scegliere bene conta. I pari danno sen(nπ) = 0. I dispari da soli non hanno limite: 1, −1, 1, … Devi prendere un indice ogni quattro: a_{4n+1} = sen(2nπ + π/2) = 1.'],
 ['fig', figSotto(), 'Tre sottosuccessioni costanti dentro la stessa successione. Ne bastano due per concludere.'],
 ['h', 'Quando due sottosuccessioni bastano per il «sì»'],
 ['p', 'Se pari e dispari vanno <b>allo stesso</b> ℓ, allora a_n → ℓ: insieme coprono tutti gli indici. Se le sottosuccessioni che hai non coprono tutto, l’accordo non prova niente.'],
 ['es', 'smontare un’oscillazione (costruito)', 'a_n = (n + (−1)^n·n)/(n + 3). Ha limite?', ['Pari: a_{2n} = (2n + 2n)/(2n + 3) = 4n/(2n + 3) → 2.', 'Dispari: il numeratore è 0, quindi a_{2n+1} = 0 → 0.', '2 ≠ 0.'], 'Non ha limite. È limitata: 0 ≤ a_n < 2.'],
 ['err', 'Sostituire l’indice solo in un punto. Se a_n = (−1)^n·n, i pari sono (−1)^{2n}·<b>2n</b> = 2n, non n.'],
 ['ricorda', ['Che cos’è una sottosuccessione e come si scrive.', 'Il teorema e la lettura al contrario.', 'Dimostrare che (−1)^n non ha limite.', 'sen(nπ/2): quali indici scegliere.', 'Quando pari e dispari bastano per il sì.']],
 ['prova', [['Una sottosuccessione di una successione non limitata è non limitata?', 'Non sempre: n sui pari e 0 sui dispari, prendi i dispari.'], ['a_n = cos(nπ/3): due sottosuccessioni?', 'a_{6n} = 1 e a_{6n+3} = −1.'], ['Se a_{2n} → 4 e a_n ha limite, quale limite?', '4.']]]
] },

'l26-2': { domanda: 'Come dimostri che cos x non ha limite all’infinito?', pezzi: [
 ['p', 'Mandi due esploratori verso +∞. Il primo si ferma solo dove cos vale 1, il secondo solo dove vale 0. Tutti e due arrivano lontanissimo, e riferiscono cose diverse. Se il limite esistesse, dovrebbero riferire la stessa cosa.'],
 ['f', 'a_n → x₀, b_n → x₀, &nbsp; f(a_n) → L₁, f(b_n) → L₂, &nbsp; L₁ ≠ L₂ &nbsp; ⇒ &nbsp; il limite di f in x₀ <b>non esiste</b>', [['x₀', 'numero o ±∞'], ['attenzione', 'a_n e b_n diversi da x₀ e nel dominio: è il teorema della pagina 25.3 letto al contrario']]],
 ['p', 'Per cos x: a_n = 2πn dà 1, b_n = 2πn + π/2 dà 0. Le due successioni vanno a +∞. Fine.'],
 ['h', 'Come si trovano le successioni'],
 ['p', 'All’indietro. <b>Prima</b> decidi quanto deve valere il pezzo che oscilla, <b>poi</b> risolvi rispetto a x. Per cos(1/x) in 0: voglio 1/x = 2πn, quindi x = 1/(2πn).'],
 ['fig', figCosUno(), 'Vicino a 0 il grafico oscilla infinite volte. I punti a_n e b_n si ammassano tutti e due nell’origine.'],
 ['passi', 'cos x · cos(1/x) per x → 0', [['a_n = 1/(2πn) → 0', 'cos(1/a_n) = cos(2πn) = 1'], ['f(a_n) = cos(1/(2πn)) · 1 → cos 0 = 1', 'l’altro coseno è continuo'], ['b_n = 1/(2πn + π/2) → 0', 'cos(1/b_n) = 0'], ['f(b_n) = 0 → 0', '1 ≠ 0: nessun limite']]],
 ['p', 'Con cos x · sen(1/x) le stesse successioni funzionano a ruoli scambiati: 0 e 1.'],
 ['h', 'Duemila conferme non bastano'],
 ['p', 'Se 2000 successioni danno lo stesso L, il limite è L? No. Forse la numero 2001 dà altro. Servirebbero <b>tutte</b>. Per dimostrare che un limite esiste si usano confronti, limiti noti, continuità.'],
 ['tab', ['vuoi dimostrare', 'ti basta'], [['non esiste', 'due successioni in disaccordo'], ['esiste ed è L', 'un ragionamento che vale per <b>ogni</b> x vicino']]],
 ['es', 'all’infinito con una radice (costruito)', 'Dimostra che sen(√x) non ha limite per x → +∞.', ['Voglio √x = 2πn + π/2, quindi a_n = (2πn + π/2)²: f(a_n) = 1.', 'Voglio √x = πn, quindi b_n = (πn)²: f(b_n) = 0.', 'Tutte e due vanno a +∞.'], '1 ≠ 0: il limite non esiste.'],
 ['err', 'Scegliere successioni che vanno nel posto sbagliato. Per x → 0, a_n = 2πn va a +∞ e non dice niente. Scrivi sempre «a_n → x₀» prima di calcolare f(a_n).'],
 ['ricorda', ['L’enunciato con le due successioni.', 'L’esempio di cos x all’infinito.', 'Il metodo all’indietro per trovarle.', 'cos x·cos(1/x) in 0.', 'Perché tante successioni d’accordo non provano l’esistenza.']],
 ['prova', [['sen(1/x) per x → 0: due successioni?', '1/(2πn + π/2) dà 1, 1/(πn) dà 0.'], ['x·sen x per x → +∞?', 'Non esiste: con πn dà 0, con 2πn + π/2 dà +∞.'], ['e^{sen x} per x → +∞?', 'Non esiste: 2πn dà 1, 2πn + π/2 dà e.']]]
] },

'l26-3': { domanda: 'E se la funzione oscilla ma sempre meno?', pezzi: [
 ['p', 'Allora il limite può esserci. sen x·cos(1/x) in 0: il coseno impazzisce, ma è tenuto fra −1 e 1, e sen x lo schiaccia a 0. Il modo pulito per dirlo è passare al valore assoluto, che cancella le questioni di segno.'],
 ['f', 'f(x) → 0 &nbsp; ⇔ &nbsp; |f(x)| → 0', [['perché', '|f(x) − 0| ≤ ε e | |f(x)| − 0 | ≤ ε sono la stessa condizione'], ['solo con 0', 'con un altro limite è falso: (−1)^n ha valore assoluto 1 e non ha limite']]],
 ['p', 'La parte utile è ⇐: per dimostrare che f → 0 studio |f|, che è ≥ 0. Il carabiniere di sotto è 0 e viene gratis. Me ne serve uno solo, di sopra.'],
 ['passi', 'sen x · cos(1/x) per x → 0', [['0 ≤ |sen x · cos(1/x)| = |sen x|·|cos(1/x)|', 'valore assoluto di un prodotto'], ['≤ |sen x|', '|cos| ≤ 1'], ['|sen x| → 0', 'carabinieri: |f| → 0, quindi f → 0']]],
 ['fig', figSmorza(), 'La curva è chiusa fra |sen x| e −|sen x|, che si stringono su 0.'],
 ['h', 'Perché non i carabinieri senza valore assoluto'],
 ['p', 'Verrebbe da scrivere −sen x ≤ sen x·cos(1/x) ≤ sen x. È vero solo se sen x ≥ 0: a sinistra di 0 i versi si girano. La prof mostra che si salva con la parità, ma il valore assoluto risolve tutto in un colpo.'],
 ['h', 'La regola generale'],
 ['f', 'f → 0 &nbsp; e &nbsp; |g| ≤ M &nbsp; ⇒ &nbsp; f·g → 0', [['g', 'limitata, può non avere limite'], ['prova', '0 ≤ |f·g| ≤ M·|f| → 0']]],
 ['p', 'È più forte del teorema sul prodotto, che vorrebbe il limite di tutte e due.'],
 ['h', 'Con le somme: disuguaglianza triangolare'],
 ['f', '|a + b| ≤ |a| + |b|', [['serve per', 'maggiorare un numeratore con più pezzi oscillanti']]],
 ['p', 'La prof la usa per una frazione del tipo (n·sen n + n²·sen n²)/(n³ + n): il numeratore in valore assoluto è ≤ n + n², e (n + n²)/(n³ + n) → 0.'],
 ['es', 'numeratore che oscilla (costruito)', 'Calcola lim (√n·cos n − 3·sen(n²))/(n + 1).', ['|numeratore| ≤ √n·|cos n| + 3·|sen(n²)| ≤ √n + 3.', '(√n + 3)/(n + 1) → 0: sotto comanda n.', 'Carabinieri su |a_n|, poi il trucco.'], '0.'],
 ['err', 'Usare il trucco per un limite diverso da 0. Da |f| → 2 non segue f → 2 né f → −2: può saltare. Se il limite previsto è L, applica il trucco a <b>f − L</b>.'],
 ['ricorda', ['L’equivalenza e perché vale solo per 0.', 'Lo schema 0 ≤ |f| ≤ qualcosa → 0.', 'Infinitesima per limitata fa 0.', 'La disuguaglianza triangolare.', 'Come adattare il trucco a L ≠ 0.']],
 ['prova', [['x²·sen(1/x³) per x → 0?', '0: è ≤ x² in valore assoluto.'], ['(cos x)/log x per x → +∞?', '0.'], ['(x + sen x)/x per x → +∞?', '1: la differenza da 1 è (sen x)/x → 0.']]]
] },

'l27-1': { domanda: 'Quanto fa 0 elevato a 0?', pezzi: [
 ['p', 'Come limite, dipende. x^x va a 1. Ma (e^{−1/x})^x, per x → 0⁺, è 0⁰ e fa e^{−1}. Quando x compare sia nella base sia nell’esponente l’intuizione non basta: si riscrive tutto con l’esponenziale e si guarda l’esponente.'],
 ['f', 'f(x)^{g(x)} = e^{g(x)·log f(x)} &nbsp; con f(x) > 0', [['passaggio «e alla»', 'così lo chiama la prof'], ['poi', 'calcolo il limite di g·log f; l’esponenziale è continuo e lo porto fuori']]],
 ['tab', ['se g·log f →', 'allora f^g →'], [['L numero', 'e^L'], ['+∞', '+∞'], ['−∞', '0'], ['nessun limite', 'nessun limite']]],
 ['p', 'Le forme indeterminate nuove sono tre: 1^{∞}, 0⁰, (+∞)⁰. Tutte vengono da g·log f = 0 · ∞. Invece 0^{+∞} <b>non</b> è indeterminata: fa e^{−∞} = 0.'],
 ['passi', 'x^x per x → 0⁺', [['x^x = e^{x·log x}', ''], ['x·log x → 0', 'il limite dimenticato'], ['e⁰ = 1', '']]],
 ['fig', figXx(), 'Il grafico arriva a 1, non a 0. Il buco è in x = 0, dove la funzione non è definita.'],
 ['h', 'Il log di qualcosa che va a 1'],
 ['p', 'Quando la base tende a 1, il logaritmo tende a 0 e si tratta così: log f = log(1 + (f − 1)), poi divido e moltiplico per f − 1.'],
 ['passi', '(cos x)^{1/x} per x → 0', [['esponente: (1/x)·log(cos x)', ''], ['= log(1 + (cos x − 1))/(cos x − 1) · (cos x − 1)/x', 'faccio comparire log(1 + y)/y'], ['→ 1 · 0 = 0', '(cos x − 1)/x = (cos x − 1)/x² · x → −1/2 · 0'], ['e⁰ = 1', '']]],
 ['p', 'Risultato generale, per 1^{∞}: il limite è e^L con L = lim g·(f − 1).'],
 ['h', 'Una successione della stessa famiglia'],
 ['p', 'n(ⁿ√n − 1): scrivo ⁿ√n = e^{(log n)/n}. L’esponente (log n)/n va a 0, quindi (e^{(log n)/n} − 1)/((log n)/n) → 1. Resta n · (log n)/n = log n → +∞. Quindi ⁿ√n va a 1, ma più lentamente di 1/n.'],
 ['es', 'un 1 alla infinito (costruito)', 'Calcola il limite per x → 0 di (1 + sen 2x)^{3/x}.', ['f − 1 = sen 2x, g = 3/x.', 'g·(f − 1) = 3·(sen 2x)/x → 6.', 'log(1 + sen 2x)/(sen 2x) → 1, quindi l’esponente va a 6.'], 'e^6.'],
 ['err', 'Fare il limite della base e poi elevare: «cos x → 1, 1 alla qualunque fa 1». È il limite a metà. Qui per caso torna; con (cos x)^{1/x²} viene e^{−1/2}.'],
 ['ricorda', ['La riscrittura e la condizione f > 0.', 'Le tre forme indeterminate.', 'x^x → 1.', 'Il trucco log(1 + (f − 1)).', 'La scorciatoia L = lim g·(f − 1) e quando vale.']],
 ['prova', [['(1 − x)^{1/x} per x → 0?', '1/e.'], ['x^{1/log x} per x → 0⁺?', 'e: l’esponente è (1/log x)·log x = 1.'], ['x^{1/x} per x → 0⁺?', '0: è 0^{+∞}, l’esponente (log x)/x va a −∞.']]]
] },

'l27-2': { domanda: 'Che cosa succede se la base oscilla e l’esponente va a +∞?', pezzi: [
 ['p', 'Che piccole differenze diventano enormi. (2 + cos x²)^x: quando la base è 3 ottieni 3^x, gigantesco; quando la base è 1 ottieni 1. Più vai avanti, più le due situazioni si allontanano.'],
 ['fig', figOscilla(), 'I picchi salgono su 3^x, ma la funzione torna a 1 infinite volte.'],
 ['passi', '(2 + cos x²)^x per x → +∞', [['voglio cos x² = 1: x² = 2πn', 'a_n = √(2πn) → +∞'], ['f(a_n) = 3^{√(2πn)} → +∞', ''], ['voglio cos x² = −1: x² = 2πn + π', 'c_n = √(2πn + π) → +∞'], ['f(c_n) = 1^{c_n} = 1', 'qui la base è <b>esattamente</b> 1, non «tende a 1»'], ['limiti diversi', 'il limite non esiste']]],
 ['p', 'Nota l’ultimo punto. 1^{∞} è indeterminata quando la base <b>tende</b> a 1. Se vale proprio 1, la potenza è 1 e basta.'],
 ['h', 'La trappola del segno'],
 ['p', 'x² = 2πn ha due soluzioni, ±√(2πn). La prof mette in guardia: b_n = −√(2πn) va a −∞, quindi per x → +∞ è inutilizzabile. Se il limite fosse per x → −∞ sarebbe proprio quella giusta.'],
 ['h', 'Con esponente limitato'],
 ['p', '(1 + cos x²)^{1/(2 + sen x²)}: qui oscillano base ed esponente. Con x² = 2πn: 2^{1/2} = √2. Con x² = 2πn + π/2: 1^{1/3} = 1. Diversi, quindi nessun limite.'],
 ['p', 'Scegli valori comodi: gli angoli dove seno e coseno valgono 0, 1, −1 rendono i conti immediati. Ma controlla che la funzione esista: con x² = 2πn + π la base è 0, e qui 0^{1/2} = 0 va bene, ma dentro un logaritmo no.'],
 ['h', 'Quando l’oscillazione non fa danni'],
 ['p', 'Non basta vedere un coseno per dire «non esiste». (3 + cos x)^{1/x}: la base sta fra 2 e 4, quindi 2^{1/x} ≤ f ≤ 4^{1/x}, e i due lati vanno a 1.'],
 ['es', 'due casi a confronto (costruito)', 'Per x → +∞: A = (2 + sen x)^x e B = (5 + sen x)^x.', ['A: la base va da 1 a 3. Con sen x = −1 ho 1, con sen x = 1 ho 3^x → +∞.', 'B: la base va da 4 a 6, quindi B ≥ 4^x.', '4^x → +∞: confronto a due.'], 'A non ha limite. B → +∞. Decide se la base scende fino a 1.'],
 ['err', 'Concludere dalla sola a_n: «3^{a_n} → +∞, quindi il limite è +∞». Una successione non basta mai per il sì.'],
 ['ricorda', ['Le due successioni per (2 + cos x²)^x.', 'Base uguale a 1 contro base che tende a 1.', 'Il segno della radice e la direzione del limite.', 'L’esempio con esponente limitato.', 'Quando l’oscillazione è innocua.']],
 ['prova', [['(1 + sen² x)^x per x → +∞?', 'Non esiste: con πn dà 1, con πn + π/2 dà 2^x → +∞.'], ['(1/2 + (1/4)·cos x)^x per x → +∞?', '0: la base sta fra 1/4 e 3/4.'], ['x^{cos x} per x → +∞?', 'Non esiste: con 2πn dà x → +∞, con 2πn + π dà 1/x → 0.']]]
] },

'l27-3': { domanda: 'Come affronti un limite che mescola tutto?', pezzi: [
 ['p', 'Con un elenco di domande, sempre nello stesso ordine. Dove va x? Chi comanda sopra, chi sotto, chi dentro il logaritmo? I pezzi principali si cancellano? Solo dopo scrivi.'],
 ['h', 'Un quoziente con il logaritmo'],
 ['p', 'log(x^{10} + 2^x + 100·cos x)/(∛x − x²) per x → +∞. Dentro il log comanda 2^x: il numeratore è x·log 2 + (qualcosa → 0). Sotto comanda x², con il meno.'],
 ['f', fr('x·log 2 + log(1 + x^{10}/2^x + 100·cos x/2^x)', 'x²(−1 + x^{−5/3})') + ' → 0', [['x contro x²', 'il numeratore cresce come x, perde'], ['100·cos x/2^x', 'in valore assoluto ≤ 100/2^x → 0'], ['∛x/x² = x^{−5/3}', '1/3 − 2 = −5/3']]],
 ['p', 'La prof chiede da che parte arriva: sopra è positivo, sotto è negativo, quindi <b>0⁻</b>.'],
 ['h', 'Una differenza di infiniti'],
 ['p', '2^{n²} − n!: raccolgo chi comanda, 2^{n²}(1 − n!/2^{n²}). Il rapporto b_n = n!/2^{n²} si studia con il criterio: b_{n+1}/b_n = (n + 1)/2^{2n+1} → 0 < 1, quindi b_n → 0 e il limite è +∞.'],
 ['p', 'Perché non applicare il criterio del rapporto alla differenza? Perché chiede termini <b>positivi</b>, e per saperlo dovresti già sapere chi vince.'],
 ['h', 'Radici cubiche'],
 ['f', '∛A − ∛B = ' + fr('A − B', '(∛A)² + ∛A·∛B + (∛B)²'), [['da', 'a³ − b³ = (a − b)(a² + ab + b²)'], ['tre addendi sotto', 'tutti dello stesso ordine: si raccoglie insieme']]],
 ['passi', '∛(x² + 2x) − ∛(x² + 3) per x → +∞', [['A − B = 2x − 3', 'x² si cancella'], ['ogni addendo sotto vale circa (x²)^{2/3} = x^{4/3}', 'sono tre'], ['≈ 2x/(3x^{4/3}) → 0', '1 < 4/3']]],
 ['fig', figRadici(), 'Con le radici quadrate la differenza resta 1/2, con le cubiche sparisce.'],
 ['p', 'Prima di fare i conti puoi <b>prevedere</b>: numeratore di grado 1, denominatore di grado 4/3. Poi lo scrivi per bene.'],
 ['es', 'cubiche con risultato finito (costruito)', 'Calcola il limite per x → +∞ di ∛(x³ + 6x²) − ∛(x³ − 1).', ['A − B = 6x² + 1.', 'Sotto: tre addendi, ognuno si comporta come x²: x²(1 + 1 + 1 + quasi 0).', '(6 + 1/x²)/3.'], '2. In generale ∛(x³ + cx²) − x → c/3, come √(x² + cx) − x → c/2.'],
 ['err', 'Usare la formula delle radici quadrate con le cubiche. (∛A − ∛B)(∛A + ∛B) dà ∛(A²) − ∛(B²): le radici sono ancora lì.'],
 ['idea', 'La check-list: 1) meta di x, 2) forma, 3) chi comanda, 4) si cancella? razionalizzo; no? raccolgo, 5) oscilla? valore assoluto o due successioni, 6) f^g? esponenziale.'],
 ['ricorda', ['La check-list.', 'Come si trova il segno 0⁺ o 0⁻.', 'Perché si raccoglie prima del criterio del rapporto.', 'La formula con i cubi.', 'Prevedere l’ordine del risultato.']],
 ['prova', [['∛(x + 1) − ∛x per x → +∞?', '0⁺: 1/(tre addendi che vanno a +∞).'], ['(n! − 3^n)/(n! + 2^n)?', '1: comanda n!.'], ['√(x² + 10x) − x per x → +∞?', '5.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
