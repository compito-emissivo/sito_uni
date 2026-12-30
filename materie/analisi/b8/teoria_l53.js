/* Teoria del Blocco 8 di Analisi, seconda parte · lezioni 53-55 della prof.ssa Ghisi (Taylor per classificare, Weierstrass e Weierstrass generalizzato).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b8_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, C = T.C, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function figTay() { return G({ alt: 'Vicino a zero la funzione si confonde con il suo primo termine meno x alla sesta su 6, che ha un massimo.', x: [-1.9, 1.9], y: [-1.5, 1.3], curve: [{ f: function (x) { return -M.pow(x, 6) / 6; }, da: -1.4, a: 1.4, c: C.s, w: 3 }, { f: function (x) { return -M.pow(x, 6) / 6 + M.pow(x, 7) * 0.12; }, da: -1.18, a: 1.72, c: C.p, w: 2.5 }], punti: [[0, 0, C.ok, 0, 5]], testi: [[-1.85, 0.55, 'primo termine −x⁶/6', { c: C.s, b: 1 }], [0.55, 1, 'la funzione', { c: C.p, b: 1 }], [0.1, -0.6, 'coincidono', { c: C.ok, g: 13 }]] }); }
function figTre() { function f(x) { return 0.35 * x * x * x * x - 1.1 * x * x; } return G({ alt: 'Schema: la funzione vale zero in zero, è negativa vicino, poi risale all’infinito da tutte e due le parti: tre zeri.', x: [-2.6, 2.6], y: [-1.4, 2.6], curve: [{ f: f, da: -2.15, a: 2.15, c: C.p, w: 3 }], punti: [[0, 0, C.ok, 0, 5], [M.sqrt(1.1 / 0.35), 0, C.ok, 0, 5], [-M.sqrt(1.1 / 0.35), 0, C.ok, 0, 5]], testi: [[-1.6, 1.7, 'sale a +∞', { c: C.p, b: 1 }], [0.4, 1.7, 'sale a +∞', { c: C.p, b: 1 }], [0.1, -1.25, 'negativa vicino a 0', { c: C.d, g: 13 }]] }); }
function figCand() { function f(x) { return x < 2.6 ? 1.4 + 1.1 * M.sin(1.9 * x - 0.3) : 1.4 + 1.1 * M.sin(1.9 * 2.6 - 0.3) + 1.25 * (x - 2.6); } var a = (M.PI / 2 + 0.3) / 1.9; return G({ h: 210, alt: 'Su un intervallo chiuso i candidati sono gli estremi, i punti stazionari e i punti ad angolo.', x: [-0.5, 5], y: [-0.7, 3.4], seg: [[0.2, 0, 0.2, f(0.2), C.mu, 1], [4.2, 0, 4.2, f(4.2), C.mu, 1]], curve: [{ f: f, da: 0.2, a: 2.6, c: C.p, w: 3 }, { f: f, da: 2.6, a: 4.2, c: C.p, w: 3 }], punti: [[0.2, f(0.2), C.s, 0, 5], [4.2, f(4.2), C.s, 0, 5], [a, f(a), C.ok, 0, 5], [2.6, f(2.6), C.d, 0, 5]], testi: [[0.3, 2.85, 'stazionario', { c: C.ok, b: 1 }], [2.9, 0.15, 'angolo', { c: C.d, b: 1 }], [3.4, 2.75, 'estremo', { c: C.s, b: 1 }], [0.13, -0.5, 'a', { b: 1 }], [4.13, -0.5, 'b', { b: 1 }]] }); }
function figSen() { return G({ h: 190, alt: 'Il valore assoluto del seno fra pi greco mezzi e tre mezzi pi greco: minimo zero in pi greco, massimo 1 agli estremi.', x: [-0.5, 5.6], y: [-0.4, 1.5], ty: [[1, '1']], tx: [[M.PI / 2, 'π/2'], [M.PI, 'π'], [1.5 * M.PI, '3π/2']], curve: [{ f: function (x) { return M.abs(M.sin(x)); }, da: M.PI / 2, a: M.PI, c: C.p, w: 3 }, { f: function (x) { return M.abs(M.sin(x)); }, da: M.PI, a: 1.5 * M.PI, c: C.p, w: 3 }], punti: [[M.PI / 2, 1, C.ok, 0, 5], [1.5 * M.PI, 1, C.ok, 0, 5], [M.PI, 0, C.d, 0, 5]], testi: [[1.3, 1.2, 'massimo', { c: C.ok, b: 1 }], [4.1, 1.2, 'massimo', { c: C.ok, b: 1 }], [2.55, 0.75, 'minimo', { c: C.d, b: 1 }]] }); }
function figWG() { function f(x) { return 0.28 * x * x + 0.5 * M.sin(1.8 * x + 0.5) + 1; } var K = f(0) + 1, a, b; for (a = -0.5; f(a) < K; a -= 0.01); for (b = 0.5; f(b) < K; b += 0.01); return G({ h: 215, alt: 'Fuori da un intervallo la funzione sta sopra K; dentro vale Weierstrass, quindi il minimo sta dentro.', x: [-4.2, 4.2], y: [-0.9, 5.4], aree: [{ f: function () { return K; }, g: function () { return 0; }, da: a, a: b, c: C.ok }], seg: [[-3.9, K, 3.9, K, C.s, 1], [a, 0, a, K, C.mu, 1], [b, 0, b, K, C.mu, 1]], curve: [{ f: f, da: -3.6, a: 3.75, c: C.p, w: 3 }], testi: [[0.15, K + 0.25, 'K = f(0) + 1', { c: C.s, b: 1 }], [a - 0.15, -0.65, 'x₀', { b: 1 }], [b - 0.15, -0.65, 'x₁', { b: 1 }], [0.15, 0.3, 'minimo qui', { c: C.ok, b: 1 }]] }); }
function figDue() { function f(x) { return 0.45 * (x - 0.3) * (x - 0.3) - 0.8; } var L = 1.6, r = M.sqrt(2.4 / 0.45); return G({ alt: 'Una funzione che va a più infinito dai due lati: sopra il minimo ogni altezza è presa due volte, sotto mai.', x: [-3.4, 3.9], y: [-2.1, 3.2], seg: [[-3.2, L, 3.7, L, C.ok, 1], [-3.2, -1.5, 3.7, -1.5, C.d, 1]], curve: [{ f: f, da: -2.5, a: 3.1, c: C.p, w: 3 }], punti: [[0.3 - r, L, C.ok, 0, 5], [0.3 + r, L, C.ok, 0, 5], [0.3, -0.8, C.s, 0, 5]], testi: [[0.15, 1.85, 'due soluzioni', { c: C.ok, b: 1 }], [0.6, -1.95, 'nessuna', { c: C.d, b: 1 }], [0.55, -0.55, 'm', { c: C.s, b: 1 }]] }); }
function figNat() { function f(x) { return x * x * M.pow(2, -x); } var q = [], n, s = []; for (n = 0; n <= 7; n++) { q.push([n, f(n), n === 3 ? C.ok : C.s, 0, 5]); if (n) s.push([n, 0, n, f(n), C.mu, 1]); } return G({ h: 210, alt: 'La funzione x al quadrato per 2 alla meno x ha la cima fra 2 e 3; sui naturali vince 3.', x: [-0.6, 8], y: [-0.2, 1.5], tx: [[2, '2'], [3, '3']], seg: s, curve: [{ f: f, da: 0, a: 7.6, c: C.p, w: 2.5 }], punti: q, testi: [[0.5, 1.3, 'cima in 2,885', { c: C.p, b: 1 }], [3.5, 1.2, 'f(3) = 9/8', { c: C.ok, b: 1 }]] }); }

SITO.teoria('analisi', 'b8', {
'l53': { filo: 'Con Taylor classifichi un punto stazionario senza fare cinque derivate. Poi cambia la domanda: non più «chi è più alto dei vicini», ma <b>chi è il più alto di tutti</b>. E prima ancora: esiste?' },
'l54': { filo: 'Weierstrass vuole un intervallo chiuso e limitato. Ma con un po’ di astuzia arrivi anche a <b>tutto ℝ</b>: basta che la funzione sia periodica, oppure che ai lati faccia quello che serve.' },
'l55': { filo: 'Weierstrass al lavoro: dalla sola forma del grafico ricavi che una funzione <b>non è iniettiva</b>, che è limitata, qual è la costante migliore in una disuguaglianza e chi vince fra i numeri naturali.' },

'l53-1': { domanda: 'Come classifichi un punto stazionario con lo sviluppo di Taylor?', pezzi: [
 ['p', 'Il criterio delle derivate successive va bene, ma derivare quattro volte una composizione è un supplizio. Lo sviluppo contiene le stesse informazioni e di solito si trova in tre righe.'],
 ['f', 'f(x) − f(0) = a_k·x^k + o(x^k),  a_k ≠ 0', [['k = 1', '0 non è stazionario: f′(0) = a₁ ≠ 0'], ['k pari, a_k > 0', 'minimo locale'], ['k pari, a_k < 0', 'massimo locale'], ['k dispari (da 3 in su)', 'flesso, ascendente se a_k > 0 e discendente se a_k < 0']]],
 ['p', 'È lo stesso criterio di prima, perché a_k = f^{(k)}(0)/k!: stesso segno, stesso ordine.'],
 ['es', 'da lezione', 'Classifica x = 0 per f(x) = x³·sen(x + x⁴) − arctg(x⁴).', ['sen(x + x⁴) = x + x⁴ − x³/6 + o(x⁴).', 'x³ per tutto: x⁴ − x⁶/6 + x⁷ + o(x⁷).', 'arctg(x⁴) = x⁴ + o(x⁸).', 'x⁴ si cancella: f(x) = −x⁶/6 + o(x⁶).'], 'Manca il termine in x, quindi è stazionario. Ordine 6, pari, segno meno: massimo locale.'],
 ['fig', figTay(), 'Schema: vicino a 0 comanda il primo termine. Lontano può succedere di tutto.'],
 ['es', 'secondo esempio di lezione', 'f(x) = e^{x + x⁴} − sen(x + x³).', ['e^{x + x⁴} = 1 + x + x²/2 + o(x²), sen(x + x³) = x + o(x²).', 'Le x si cancellano: f(x) = 1 + x²/2 + o(x²).'], 'f(0) = 1, minimo locale. Il termine noto 1 non conta: si guarda f(x) − f(0).'],
 ['h', 'Un uso furbo: contare le soluzioni'],
 ['p', 'Aggiungi x^20 al primo esempio: f(x) = x³·sen(x + x⁴) − arctg(x⁴) + x^20. Quante soluzioni ha f(x) = 0? Almeno <b>tre</b>.'],
 ['fig', figTre(), 'Schema della situazione, non il grafico vero.'],
 ['passi', 'Perché tre', [['f(0) = 0', 'la prima è gratis'], ['f(x) = −x⁶/6 + o(x⁶)', 'vicino a 0, da tutte e due le parti, è negativa'], ['f(x) ≥ x^20 − |x|³ − π/2 → +∞', 'per x → ±∞ diventa positiva'], ['teorema degli zeri a destra e a sinistra', 'altre due soluzioni']]],
 ['int', 'Puoi anche localizzarle: f(−1) e f(−1/2) hanno segni opposti, e così f(1/10) e f(1/2). Quindi una soluzione sta in ]−1, −1/2[ e una in ]1/10, 1/2[.'],
 ['err', 'Credere che lo sviluppo dica qualcosa lontano dal centro. x² − x⁴ comincia con x², quindi 0 è di minimo <b>locale</b>; ma la funzione va a −∞. Mai scrivere «minimo assoluto» da uno sviluppo.'],
 ['ricorda', ['Il primo termine non nullo decide.', 'Che cosa vuol dire k = 1.', 'L’esempio con −x⁶/6.', 'Il ragionamento delle tre soluzioni.', 'Locale, non assoluto.']],
 ['prova', [['f(x) = 2 + x³ − x⁴ + o(x⁴)?', 'Flesso ascendente.'], ['f(x) = 1 − 3x² + x⁵ + o(x⁵)?', 'Massimo locale.'], ['cos x − 1 + x²/2?', 'x⁴/24 + o(x⁴): minimo locale.']]]
] },

'l53-2': { domanda: 'Quando sei sicuro che massimo e minimo esistono?', pezzi: [
 ['p', 'Cercare il massimo di una funzione che non ce l’ha è tempo perso. Prima di fare derivate, chiediti se esiste. Per questo c’è un teorema.'],
 ['f', 'f continua su [a, b] chiuso e limitato  ⟹  f ha massimo e minimo in [a, b]', [['nome', 'teorema di Weierstrass, (W)'], ['compatto', 'in ℝ vuol dire chiuso e limitato: (W) vale su ogni compatto']]],
 ['h', 'Tre modi di rovinarlo'],
 ['tab', ['funzione', 'che cosa manca', 'risultato'], [['1/x per x > 0 e f(0) = 0, su [0, 1]', 'continua', 'sup = +∞, niente massimo'], ['arctg x su [0, +∞[', 'limitato', 'sup = π/2, mai raggiunto'], ['x² su [0, 1[', 'chiuso', 'sup = 1, mai raggiunto']]],
 ['p', 'Se le ipotesi mancano, il teorema <b>tace</b>: il massimo può esserci lo stesso, ma lo devi provare in un altro modo.'],
 ['h', 'Dove si cercano'],
 ['fig', figCand(), 'Tre tipi di candidati. Vince chi ha il valore più alto, chi più basso.'],
 ['passi', 'La procedura', [['(W): esistono', 'f continua, intervallo chiuso e limitato. Va scritto'], ['punti stazionari interni', 'f′ = 0, e butto quelli fuori dall’intervallo'], ['punti interni dove f non è derivabile', 'valori assoluti, radici'], ['i due estremi a e b', 'sempre'], ['calcolo f in tutti i candidati e confronto', 'non serve classificarli']]],
 ['es', 'su un intervallo chiuso (costruito)', 'Massimo e minimo di f(x) = x³ − 12x su [−1, 3].', ['Continua su un intervallo chiuso e limitato: esistono per (W).', 'f′ = 3x² − 12 = 0 in ±2; −2 è fuori, resta 2.', 'f(−1) = 11, f(2) = −16, f(3) = −9.'], 'Massimo 11 (in −1), minimo −16 (in 2).'],
 ['idea', 'Non perdere tempo con f″. Sapendo già che massimo e minimo esistono, basta la gara fra i valori: due conti invece di uno studio completo.'],
 ['p', 'Un’ultima cosa sulle parole. Il massimo assoluto, se esiste, è <b>unico</b>: è un numero. I punti in cui viene raggiunto possono essere tanti. E dipende dall’insieme: x² ha massimo 1 su [0, 1] e massimo 9 su [0, 3].'],
 ['err', 'Dimenticare gli estremi. Nell’esempio il massimo sta proprio in −1, dove f′ = −9: non è un punto stazionario.'],
 ['ricorda', ['Enunciato di (W).', 'I tre controesempi.', 'I tre tipi di candidati.', 'Perché non serve classificare.', 'Massimo contro punto di massimo.']],
 ['prova', [['e^x su ]0, 1]: si può usare (W)?', 'No, non è chiuso. Il massimo però c’è: e.'], ['f′ non si annulla in ]a, b[: dove sono massimo e minimo?', 'Se f è continua e derivabile, agli estremi.'], ['x² − 2x su [0, 3]?', 'Minimo −1 in 1, massimo 3 in 3.']]]
] },

'l54-1': { domanda: 'Come si svolge un esercizio completo di massimo e minimo?', pezzi: [
 ['p', 'Prima un caso liscio, poi uno con un angolo, poi un caso senza intervallo chiuso. Lo schema è sempre lo stesso: esistono, candidati, confronto.'],
 ['es', 'liscio, da lezione', 'x² su [−1, 2].', ['Continua su un compatto: massimo e minimo esistono.', 'Derivabile ovunque; f′ = 2x = 0 in 0, interno.', 'f(0) = 0, f(−1) = 1, f(2) = 4.'], 'Minimo 0, massimo 4.'],
 ['es', 'con un angolo, da lezione', '|sen x| su [π/2, 3π/2].', ['Continua su un compatto: esistono.', 'In π l’argomento cambia segno: f non è derivabile. È un candidato.', 'In ]π/2, π[ f′ = cos x, in ]π, 3π/2[ f′ = −cos x: mai 0 all’interno.', 'f(π) = 0, f(π/2) = 1, f(3π/2) = 1.'], 'Minimo 0 in un punto, massimo 1 in due punti.'],
 ['fig', figSen(), 'Il minimo è proprio dove la derivata non esiste.'],
 ['p', 'Con i valori assoluti: guarda dove l’argomento vale 0, e in ogni pezzo togli il modulo con il segno giusto.'],
 ['h', 'Funzioni periodiche'],
 ['p', 'f: ℝ → ℝ continua e periodica di periodo P. ℝ non è limitato, quindi (W) non si applica direttamente. Ma in un intervallo lungo P hai già visto <b>tutti</b> i valori che f può prendere.'],
 ['f', 'f continua e periodica su ℝ  ⟹  ha massimo e minimo', [['perché', '(W) su [0, P], poi i valori si ripetono'], ['basta', 'che l’insieme contenga un intervallo chiuso lungo P']]],
 ['p', 'L’insieme può anche non essere chiuso. A lezione: f(x) = sen^10 x + e^{cos x}·arctg(sen x) su [3, 25[. Il periodo è 2π, circa 6,28, e dentro ci sta [4, 4 + 2π]. Quindi massimo e minimo ci sono, anche se 25 è escluso.'],
 ['es', 'con il periodo (costruito)', 'Massimo e minimo di f(x) = sen x + cos x su ]0, 7[.', ['È continua con periodo 2π. Un intervallo chiuso lungo 2π dentro ]0, 7[: [0,5, 0,5 + 2π], che finisce a 6,78.', 'Quindi esistono, e sono quelli su tutto ℝ.', 'f′ = cos x − sen x = 0 quando tg x = 1: π/4 e 5π/4.', 'f(π/4) = √2, f(5π/4) = −√2.'], 'Massimo √2, minimo −√2.'],
 ['int', 'E se l’intervallo è più corto del periodo? Allora niente garanzie automatiche: sen x su ]0, 1[ non ha né massimo né minimo.'],
 ['err', 'Vedere «funzione su un insieme non chiuso» e scrivere subito «non ha massimo». (W) dà una condizione <b>sufficiente</b>: se manca, si cerca un’altra strada.'],
 ['ricorda', ['Lo schema esistono, candidati, confronto.', '|sen x| e il punto π.', 'Perché le periodiche hanno massimo e minimo.', 'Che cosa basta chiedere all’insieme.', 'L’esempio con [3, 25[.']],
 ['prova', [['|x − 1| su [0, 3]?', 'Minimo 0 in 1, massimo 2 in 3.'], ['cos(3x) su ]0, 3[: ha massimo?', 'Sì: periodo 2π/3, circa 2,09, e ci sta dentro.'], ['sen x + x è periodica?', 'No: va a +∞.']]]
] },

'l54-2': { domanda: 'E se la funzione è definita su tutto ℝ?', pezzi: [
 ['p', 'Immagina una valle fra due montagne altissime. Il punto più basso esiste di sicuro, e sta nella valle: sulle montagne non vale la pena cercarlo. Il teorema generalizzato è questo.'],
 ['f', 'f: ℝ → ℝ continua, f → +∞ per x → +∞ e per x → −∞  ⟹  f ha minimo', [['nome', 'Weierstrass generalizzato, (WG)'], ['e il massimo?', 'non c’è: f non è limitata superiormente']]],
 ['fig', figWG(), 'Fuori da [x₀, x₁] sei sopra K. Dentro vale Weierstrass.'],
 ['passi', 'Dimostrazione', [['K = f(0) + 1', 'un’altezza appena sopra un valore che f prende'], ['esistono x₀ < 0 e x₁ > 0 con f(x) ≥ K fuori da [x₀, x₁]', 'è la definizione dei due limiti'], ['in [x₀, x₁] f ha un minimo m', '(W), perché è chiuso e limitato'], ['m ≤ f(0)', '0 sta in [x₀, x₁]'], ['fuori: f(x) ≥ f(0) + 1 > m', 'quindi m vince su tutto ℝ']]],
 ['p', 'Perché proprio f(0) + 1 e non un numero a caso? Perché serve un K più alto di almeno un valore preso <b>dentro</b>. Così chi sta fuori perde di sicuro.'],
 ['h', 'Le versioni'],
 ['tab', ['ai due estremi f tende a', 'conclusione'], [['+∞ e +∞', 'ha minimo'], ['−∞ e −∞', 'ha massimo'], ['ℓ e ℓ, lo stesso numero', 'ha almeno uno dei due: massimo se da qualche parte f > ℓ, minimo se da qualche parte f < ℓ']]],
 ['p', 'Valgono anche su semirette e intervalli aperti, per esempio ]0, +∞[ con i limiti in 0⁺ e a +∞. Se un estremo è compreso, come in [0, +∞[, lì basta la continuità.'],
 ['es', 'i due esempi di lezione', '1) x^100 − arctg(x^10) + x³ − sen⁵x.   2) (x³ + arctg x)/(x⁵ + x³ + x + arctg x).', ['1) Continua, raccogliendo x^100 va a +∞ da tutte e due le parti: ha minimo.', '2) In 0 è 0/0: con Taylor x/(2x) → 1/2. Ponendo f(0) = 1/2 diventa continua.', 'A ±∞ tende a 0, ed è sempre positiva: sopra e sotto hanno lo stesso segno. Ci sono valori > 0, quindi ha massimo.', 'Il minimo no: l’inf è 0 ma non viene mai raggiunto.'], 'La prima ha minimo, la seconda ha massimo e non ha minimo.'],
 ['es', 'trovarlo davvero (costruito)', 'Minimo di f(x) = x² + 16/x su ]0, +∞[.', ['Per x → 0⁺ va a +∞, per x → +∞ va a +∞, continua: il minimo esiste.', 'f′ = 2x − 16/x² = 0 quando x³ = 8, cioè x = 2.', 'È l’unico punto stazionario e non ci sono altri candidati.'], 'Minimo f(2) = 12.'],
 ['err', 'Usare (WG) con due limiti <b>diversi</b>. arctg x tende a −π/2 e π/2: non ha né massimo né minimo.'],
 ['ricorda', ['Enunciato di (WG).', 'La scelta di K e perché.', 'La dimostrazione in cinque passi.', 'La tabella delle versioni.', 'Il caso con ℓ e ℓ.']],
 ['prova', [['x⁴ − 5x ha minimo su ℝ?', 'Sì, per (WG).'], ['1/(1 + x²) ha minimo?', 'No: tende a 0 e resta positiva. Ha massimo 1.'], ['x·e^{−x²}?', 'Tende a 0 dai due lati e prende valori di tutti e due i segni: ha sia massimo sia minimo.']]]
] },

'l55-1': { domanda: 'Che cosa puoi dire di una funzione conoscendo solo come finisce ai lati?', pezzi: [
 ['p', 'Un grafico continuo che scende da +∞ e torna a +∞ è una U, magari storta. In una U ogni altezza sopra il fondo viene toccata due volte, e sotto il fondo mai.'],
 ['fig', figDue(), 'Sopra m almeno due soluzioni, sotto m nessuna.'],
 ['f', 'f continua su ℝ, f → +∞ per x → ±∞  ⟹  f non è surgettiva e non è iniettiva', [['m', 'il minimo, che esiste per (WG)']]],
 ['passi', 'Dimostrazione', [['m = f(x₀) minimo', '(WG)'], ['λ < m: f(x) = λ non ha soluzioni', 'non è surgettiva'], ['in ]x₀, +∞[ f va da m a +∞', 'valori intermedi: prende ogni λ > m'], ['in ]−∞, x₀[ lo stesso', 'prende ogni λ > m un’altra volta'], ['ogni λ > m è preso almeno due volte', 'non è iniettiva']]],
 ['p', 'Con tutti e due i limiti a −∞ è uguale, con il massimo. E «almeno due» non è «esattamente due»: la U può avere altre onde.'],
 ['h', 'Limite finito: allora è limitata'],
 ['f', 'f: [a, +∞[ → ℝ continua, f → ℓ ∈ ℝ per x → +∞  ⟹  f è limitata', [['il contrario', 'è falso: sen x è limitata ma non ha limite']]],
 ['passi', 'Dimostrazione: due pezzi', [['da un certo x₀ in poi ℓ − 1 ≤ f(x) ≤ ℓ + 1', 'definizione di limite'], ['in [a, x₀] f ha minimo m e massimo K', '(W)'], ['min{m, ℓ − 1} ≤ f(x) ≤ max{K, ℓ + 1}', 'metto insieme i due pezzi']]],
 ['p', 'È lo stesso trucco di (WG): lontano ci pensa il limite, vicino ci pensa (W). Riconoscerlo ti fa ricordare tre dimostrazioni al prezzo di una.'],
 ['es', 'contare con il minimo (costruito)', 'Quante soluzioni ha x² − 4x = λ, al variare di λ?', ['Continua, va a +∞ dai due lati. f′ = 2x − 4 = 0 in 2, f(2) = −4: è il minimo.', 'A sinistra di 2 è strettamente decrescente, a destra strettamente crescente: su ogni lato al più una.'], 'Nessuna se λ < −4, una se λ = −4, due se λ > −4. Per dire «esattamente» è servita la monotonia.'],
 ['err', 'Dimenticare la continuità. f(x) = 1/x per x > 0 e f(0) = 0 su [0, +∞[ ha limite 0, ma vicino a 0 esplode: non è limitata.'],
 ['ricorda', ['Perché una U non è iniettiva né surgettiva.', 'Dove usi (WG) e dove i valori intermedi.', 'Limite finito e limitata: due pezzi.', 'Il contrario falso con sen x.', 'Quando puoi dire «esattamente».']],
 ['prova', [['x⁶ − x è iniettiva?', 'No: va a +∞ dai due lati.'], ['f continua su ℝ con limiti 3 e −1: è limitata?', 'Sì: stesso ragionamento sui due lati.'], ['−x² + 4x prende il valore 5?', 'No: il massimo è 4, in x = 2.']]]
] },

'l55-2': { domanda: 'Qual è la costante migliore in una disuguaglianza?', pezzi: [
 ['p', '«Esiste c tale che x² ≤ c·e^x per ogni x ≥ 0?» Con c = un miliardo sarà vero. La domanda interessante è: fino a dove puoi scendere?'],
 ['f', 'g(x) ≤ c·h(x) per ogni x, con h > 0  ⟺  c ≥ g(x)/h(x) per ogni x  ⟺  c ≥ sup g/h', [['h > 0', 'serve per dividere senza girare il verso'], ['la migliore', 'la più piccola che va bene: c = sup di g/h']]],
 ['p', 'Quindi una domanda sulle disuguaglianze diventa «trova il sup di una funzione». Se ti chiedono solo se c esiste, basta che g/h sia <b>limitata</b> superiormente.'],
 ['es', 'solo l’esistenza, da lezione', 'x² + arctg x + x ≤ c·(x² + arctg x² + 1) per x ≥ 0.', ['Il secondo fattore è ≥ 1 > 0: divido.', 'f = (x² + arctg x + x)/(x² + arctg x² + 1) è continua su [0, +∞[ e tende a 1.', 'Per l’unità precedente è limitata.'], 'c esiste. Nessuna derivata.'],
 ['es', 'la migliore, da lezione', 'x² ≤ c·e^x per x ≥ 0.', ['f(x) = x²·e^{−x}: vale 0 in 0, tende a 0, è positiva in mezzo. Ha massimo per (WG).', 'f′ = x(2 − x)·e^{−x} = 0 in 0 e in 2. In 0 vale 0, quindi il massimo è in 2.'], 'c = f(2) = 4/e², circa 0,541.'],
 ['h', 'E se la variabile è un numero naturale?'],
 ['p', 'Il massimo di n²·e^{−n} è facile: la cima della funzione è in 2, che è naturale. Ma con n²·2^{−n} la cima sta in 2/log 2, circa 2,885. E 2,885 non è un naturale.'],
 ['fig', figNat(), 'Conta solo i pallini. Il più alto è uno dei due vicini alla cima.'],
 ['passi', 'Il metodo', [['f(x) = x²·2^{−x},  f′ = x·2^{−x}·(2 − x·log 2)', 'derivo sui reali'], ['cresce fino a 2/log 2, poi decresce', 'segno di f′'], ['vince n₀ = 2 oppure n₁ = 3', 'i due naturali ai lati della cima: tutti gli altri stanno più in basso'], ['f(2) = 1,  f(3) = 9/8', 'li calcolo tutti e due']]],
 ['p', 'Il massimo è 9/8, in n = 3. Non arrotondare la cima: quello che conta è chi ha il <b>valore</b> più alto, non chi è più vicino.'],
 ['h', 'Dal basso: f(x) ≥ c > 0'],
 ['p', 'A lezione: esiste c > 0 con sen^10 x + cos^20 x ≥ c per ogni x? La funzione è continua e periodica, quindi ha minimo. Il minimo è un valore <b>preso</b>, e non può essere 0: seno e coseno non si annullano insieme. Dunque è positivo, e c = minimo va bene.'],
 ['slide', 'A p. 5 della lezione c’è scritto che il massimo sui naturali è ≤ 2/log 2. Quello è il <b>punto</b>, non il valore: si intende ≤ f(2/log 2), circa 1,127.'],
 ['err', 'Dire «f > 0 sempre, quindi f ≥ c > 0». 1/(1 + x²) è sempre positiva ma va a 0: nessuna c funziona. Serve che il minimo <b>esista</b>.'],
 ['ricorda', ['Da disuguaglianza a sup.', 'Quando basta dire «limitata».', 'x² ≤ c·e^x per intero.', 'Il metodo sui naturali.', 'Perché serve il minimo e non solo f > 0.']],
 ['prova', [['La migliore c per x ≤ c·e^x, x ≥ 0?', '1/e, in x = 1.'], ['La migliore c per arctg x ≤ c, x ≥ 0?', 'π/2: è un sup, non un massimo, e va bene lo stesso.'], ['Massimo di n/2^n sui naturali?', '1/2, preso in n = 1 e in n = 2.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
