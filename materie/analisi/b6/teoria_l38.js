/* Teoria del Blocco 6 di Analisi, seconda parte · lezioni 38-40 della prof.ssa Ghisi (centro x₀, funzioni iperboliche, parte principale).
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle lezioni. Ricalcoli in tests/teoria_analisi_b6_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function figUno() { var q = M.PI / 4; return D.piano({ w: 330, h: 220, alt: 'Arcotangente con la retta tangente e la parabola di Taylor nel punto 1.', x: [-0.5, 3], y: [-0.25, 1.75], nx: 'x', ny: '', tx: [[1, '1']], ty: [[q, 'π/4']], seg: [[1, 0, 1, q, C.mu, 1], [0, q, 1, q, C.mu, 1]], curve: [{ f: M.atan, da: -0.2, a: 2.85, c: C.p, w: 3 }, { f: function (x) { return q + (x - 1) / 2; }, da: 0, a: 2.7, c: C.d, w: 2 }, { f: function (x) { return q + (x - 1) / 2 - (x - 1) * (x - 1) / 4; }, da: -0.15, a: 2.8, c: C.ok, w: 2 }], punti: [[1, q, C.s, 0, 5]], testi: [[1.25, 1.45, 'ordine 1', { c: C.d, b: 1 }], [2.1, 0.72, 'ordine 2', { c: C.ok, b: 1 }], [1.25, 0.4, 'arctg x', { c: C.p, b: 1 }]] }); }
function figAssi() {
 var h = L(16, 50, 322, 50, C.p, 2) + L(16, 116, 322, 116, C.ok, 2), i, X;
 for (i = -2; i <= 2; i++) { X = 169 + i * 62; h += L(X, 44, X, 56, C.p, 2) + L(X, 110, X, 122, C.ok, 2) + s(X, 34, String(2 + i), { a: 'middle', b: i ? 0 : 1 }) + s(X, 142, i < 0 ? '−' + (-i) : String(i), { a: 'middle', b: i ? 0 : 1 }); }
 h += L(169, 60, 169, 106, C.s, 2) + '<circle cx="169" cy="50" r="5" fill="' + C.s + '"/><circle cx="169" cy="116" r="5" fill="' + C.s + '"/>' + s(180, 88, 'h = x − 2', { c: C.s, b: 1 }) + s(16, 34, 'x', { b: 1, c: C.p }) + s(16, 142, 'h', { b: 1, c: C.ok });
 return T.svg(334, 152, 'Due assi: x vicino a 2 corrisponde ad h vicino a 0, con h uguale a x meno 2.', h);
}
function figSpecchio() { return D.piano({ w: 330, h: 230, alt: 'Tangente e arcotangente simmetriche rispetto alla retta y uguale x: una sale sopra, l’altra scende sotto.', x: [-0.15, 2.05], y: [-0.15, 1.75], nx: 'x', ny: '', curve: [{ f: function (x) { return x; }, da: 0, a: 1.65, c: C.mu, tr: 1, w: 1.5 }, { f: M.tan, da: 0, a: 1.02, c: C.d }, { f: M.atan, da: 0, a: 1.9, c: C.ok }], testi: [[0.12, 1.2, 'tg: x + x³/3', { c: C.d, b: 1 }], [1.05, 0.55, 'arctg: x − x³/3', { c: C.ok, b: 1 }]] }); }
function figIp() { return [D.piano({ w: 190, h: 180, alt: 'Coseno iperbolico, pari, con minimo 1, e seno iperbolico, dispari.', x: [-2.2, 2.2], y: [-3, 4], nx: '', ny: '', curve: [{ f: M.cosh, da: -1.95, a: 1.95, c: C.p }, { f: M.sinh, da: -1.75, a: 2, c: C.d }], punti: [[0, 1, C.p, 0, 4]], testi: [[-1.45, 3.2, 'cosh', { c: C.p, b: 1 }], [0.55, -1.2, 'senh', { c: C.d, b: 1 }]] }), D.piano({ w: 190, h: 180, alt: 'Tangente iperbolica: cresce fra meno 1 e 1 senza raggiungerli.', x: [-3.2, 3.2], y: [-1.6, 1.8], nx: '', ny: '', seg: [[-3, 1, 3, 1, C.mu, 1], [-3, -1, 3, -1, C.mu, 1]], curve: [{ f: M.tanh, da: -3, a: 3, c: C.ok }], testi: [[0.2, 1.32, 'tende a 1', { c: C.ok, b: 1 }], [0.25, -1.4, '−1', {}]] })]; }
function figIper() { var p = 0.95, a = M.cosh(p), b = M.sinh(p), r = function (x) { return M.sqrt(M.max(0, x * x - 1)); }; return D.piano({ w: 330, h: 210, alt: 'Ramo destro dell’iperbole X² meno Y² uguale 1 con il punto di coordinate cosh t e senh t e il settore di area t mezzi.', x: [-0.5, 3.1], y: [-1.7, 2.1], nx: 'X', ny: 'Y', aree: [{ f: function (x) { return x * b / a; }, g: function (x) { return x < 1 ? 0 : r(x); }, da: 0, a: a, c: C.s }], seg: [[0, 0, a, b, C.s, 0]], curve: [{ f: r, da: 1, a: 2.2, c: C.p }, { f: function (x) { return -r(x); }, da: 1, a: 1.9, c: C.p }], punti: [[a, b, C.d, 0, 5]], testi: [[1.7, 0.92, '(cosh t, senh t)', { c: C.d, b: 1 }], [0.8, -0.3, '1', {}], [0.12, 1.35, 'area t/2', { c: C.s, b: 1 }]] }); }
function figCC() { return D.piano({ w: 330, h: 210, alt: 'Coseno iperbolico sopra e coseno sotto, con le parabole 1 più e meno x al quadrato mezzi.', x: [-2.2, 2.5], y: [-1.3, 3.6], nx: 'x', ny: '', curve: [{ f: function (x) { return 1 + x * x / 2; }, da: -2, a: 2, c: C.mu, tr: 1, w: 2 }, { f: function (x) { return 1 - x * x / 2; }, da: -1.95, a: 1.95, c: C.mu, tr: 1, w: 2 }, { f: M.cosh, da: -1.85, a: 1.85, c: C.p }, { f: M.cos, da: -2, a: 2, c: C.d }], testi: [[0.35, 2.7, 'cosh x', { c: C.p, b: 1 }], [1.35, 0.62, 'cos x', { c: C.d, b: 1 }], [0.1, -1.12, 'tratteggio: 1 ± x²/2', { g: 13 }]] }); }
function figInv() { return D.piano({ w: 330, h: 230, alt: 'Metà destra del coseno iperbolico e la sua inversa, simmetriche rispetto alla retta y uguale x.', x: [-0.4, 4.4], y: [-0.4, 3.6], nx: 'x', ny: '', tx: [[1, '1']], ty: [[1, '1']], curve: [{ f: function (x) { return x; }, da: 0, a: 3.3, c: C.mu, tr: 1, w: 1.5 }, { f: M.cosh, da: 0, a: 1.9, c: C.p }, { f: function (x) { return M.log(x + M.sqrt(x * x - 1)); }, da: 1, a: 4.1, c: C.ok }], punti: [[0, 1, C.p, 0, 4], [1, 0, C.ok, 0, 4]], testi: [[0.25, 2.7, 'cosh, x ≥ 0', { c: C.p, b: 1 }], [2.55, 1.15, 'l’inversa', { c: C.ok, b: 1 }]] }); }
function figPP() { return [D.piano({ w: 190, h: 170, alt: 'Vicino a zero la parabola si confonde con la retta meno 3x.', x: [-0.35, 0.6], y: [-1.5, 1.3], nx: '', ny: '', curve: [{ f: function (x) { return -3 * x; }, da: -0.3, a: 0.45, c: C.mu, tr: 1, w: 2 }, { f: function (x) { return 2 * x * x - 3 * x; }, da: -0.3, a: 0.55, c: C.p }], testi: [[0.1, 0.8, 'in 0: −3x', { b: 1 }]] }), D.piano({ w: 190, h: 170, alt: 'Lontano la stessa funzione ha l’andamento di 2x al quadrato.', x: [-3, 22], y: [-150, 900], nx: '', ny: '', curve: [{ f: function (x) { return 2 * x * x; }, da: 0, a: 20.5, c: C.mu, tr: 1, w: 2 }, { f: function (x) { return 2 * x * x - 3 * x; }, da: 0, a: 20.8, c: C.p }], testi: [[1, 620, 'a +∞: 2x²', { b: 1 }]] })]; }
function figAlfa() { var h = '', r = function (y, t, c, l, m, d, v) { h += s(12, y - 38, t, { b: 1, g: 13.5 }) + L(20, y, 165, y, C.ok, 5) + L(165, y, 314, y, C.d, 5) + '<circle cx="165" cy="' + y + '" r="7" fill="' + C.s + '"/>' + s(80, y - 12, l, { a: 'middle', c: C.ok, b: 1 }) + s(165, y - 14, m, { a: 'middle', c: C.s, b: 1 }) + s(250, y - 12, d, { a: 'middle', c: C.d, b: 1 }) + s(165, y + 26, v, { a: 'middle', b: 1 }); }; r(56, 'x → 0⁺, diviso x^α', 0, '0', '2/11', '+∞', 'α = 2'); r(152, 'x → +∞, per x^α', 0, '0', '2/11', '+∞', 'α = 9/11'); return T.svg(334, 188, 'I due esercizi con le radici undicesime: valori critici alfa uguale a 2 e a 9 undicesimi, limite 2 undicesimi.', h); }
function figSuc() { var q = [], n, f = function (n, a) { return n * n * (M.pow(M.cos(1 / n), n) - 1 - a / n); }; for (n = 2; n <= 24; n += 2) { q.push([n, f(n, -0.5), C.ok, 0, 4]); q.push([n, f(n, -0.55), C.d, 0, 4]); q.push([n, f(n, -0.45), C.s, 0, 4]); } return D.piano({ w: 330, h: 220, alt: 'Con a uguale a meno un mezzo la successione si ferma a un ottavo, con a poco diverso va a più o meno infinito.', x: [-1.5, 27], y: [-1.5, 1.8], nx: 'n', ny: '', punti: q, testi: [[3, 1.35, 'a = −0,55: sale', { c: C.d, b: 1 }], [13.5, 0.32, 'a = −0,5: va a 1/8', { c: C.ok, b: 1 }], [3, -1.15, 'a = −0,45: scende', { c: C.s, b: 1 }]] }); }

SITO.teoria('analisi', 'b6', {
'l38': { filo: 'Finora il centro era sempre 0. Se la x va verso 2, o verso 1, sposti l’origine: chiami <b>h</b> la distanza dal centro, e h torna ad andare a 0. Da lì in poi usi gli sviluppi che sai già.' },
'l39': { filo: 'Seno, coseno e tangente <b>iperbolici</b>: sono solo combinazioni di e^x ed e^{−x}. Hanno quasi le stesse formule di quelli normali, con qualche segno cambiato. Il lavoro è ricordare dove.' },
'l40': { filo: 'La <b>parte principale</b> è la risposta a «chi comanda?», data con precisione. Con questa parola si risolvono i limiti con parametro, comprese le successioni: l’ultimo esercizio è a livello di compito.' },

'l38-1': { domanda: 'Come si scrive Taylor se il punto non è 0?', pezzi: [
 ['p', 'La costruzione è la stessa: stesso valore, stessa pendenza, stessa curvatura, ma <b>nel punto x₀</b>. E al posto di x, che misurava la distanza da 0, metti x − x₀, che misura la distanza dal nuovo centro.'],
 ['f', 'f(x) = f(x₀) + f′(x₀)(x − x₀) + f″(x₀)·(x − x₀)²/2 + … + f^{(n)}(x₀)·(x − x₀)^n/n! + o((x − x₀)^n)', [['x₀', 'il centro: le derivate si calcolano lì'], ['x − x₀', 'piccolo, perché x → x₀'], ['l’errore', 'è o((x − x₀)^n), non o(x^n)']]],
 ['f', 'f(x₀ + h) = f(x₀) + f′(x₀)h + f″(x₀)·h²/2 + … + o(h^n)', [['h = x − x₀', 'stessa formula, scritta più corta; h → 0']]],
 ['p', 'La seconda è uno sviluppo in 0 travestito: se g(h) = f(x₀ + h), allora g^{(k)}(0) = f^{(k)}(x₀). Per questo tutte le regole viste restano valide.'],
 ['passi', 'arctg x con centro 1, ordine 2', [['f(1) = π/4', ''], ['f′(x) = 1/(1 + x²), f′(1) = 1/2', ''], ['f″(x) = −2x/(1 + x²)², f″(1) = −2/4 = −1/2', 'va divisa per 2!'], ['π/4 + (x − 1)/2 − (x − 1)²/4 + o((x − 1)²)', 'oppure con h: π/4 + h/2 − h²/4 + o(h²)']]],
 ['fig', figUno(), 'L’ordine 1 è la retta tangente. L’ordine 2 le dà la curvatura giusta.'],
 ['p', 'Nota: fermandosi all’ordine 1 si ritrova f(x) = f(x₀) + f′(x₀)(x − x₀) + o(x − x₀), la formula della retta tangente.'],
 ['h', 'Un polinomio cambia solo vestito'],
 ['p', 'P(x) = 1 + x + x² si può scrivere con x − 1. Poni x = y + 1: 1 + (y + 1) + (y + 1)² = 3 + 3y + y². Quindi P(x) = 3 + 3(x − 1) + (x − 1)². È un’uguaglianza <b>esatta</b>, senza errore.'],
 ['es', 'con le derivate (costruito)', '√x con centro 9, ordine 2. Usalo per stimare √9,3.', ['f(9) = 3, f′(9) = 1/6.', 'f″(x) = −1/(4x√x), f″(9) = −1/108.', '3 + h/6 − h²/216 + o(h²), con h = 0,3: 3 + 0,05 − 0,000417.'], '3,049583. Il valore vero è 3,049590.'],
 ['err', 'Scrivere (x − 1)² e poi sviluppare il quadrato «per ordine». Così perdi l’informazione: x non è piccolo, x − 1 sì. Lascia tutto in potenze di x − x₀.'],
 ['idea', 'Nei limiti conviene sempre la versione con h. Scrivi subito «pongo x = x₀ + h, h → 0» e dimentichi il centro.'],
 ['ricorda', ['Le due versioni della formula.', 'Che cosa sta dentro l’o piccolo.', 'Lo sviluppo di arctg in 1.', 'Il legame con la retta tangente.', 'Come si riscrive un polinomio.']],
 ['prova', [['Coefficiente di (x − x₀)³?', 'f‴(x₀)/6.'], ['x² con centro 3?', '9 + 6h + h², esatto.'], ['log x con centro 1, ordine 2?', 'h − h²/2 + o(h²), con h = x − 1.']]]
] },

'l38-2': { domanda: 'Posso evitare di derivare anche quando il centro non è 0?', pezzi: [
 ['p', 'La lezione dice che «nella maggior parte dei casi» le derivate servono. Ma con le funzioni elementari quasi sempre c’è un’alternativa: scrivi x = x₀ + h, usa una <b>proprietà</b> della funzione per separare x₀ da h, e poi sviluppa in h.'],
 ['fig', figAssi(), 'Stesso punto, due nomi. x → 2 è la stessa cosa di h → 0.'],
 ['tab', ['funzione', 'proprietà', 'risultato'], [['e^x in 2', 'e^{2+h} = e²·e^h', 'e²(1 + h + h²/2 + h³/6 + h⁴/24 + o(h⁴))'], ['sen x in 1', 'sen(1 + h) = sen 1·cos h + cos 1·sen h', 'sen 1 + cos 1·h − (sen 1)h²/2 − (cos 1)h³/6 + …'], ['log(x + 3) in 0', 'log(3(1 + x/3)) = log 3 + log(1 + x/3)', 'log 3 + x/3 − x²/18 + o(x²)'], ['1/(4 + x) in 0', '(1/4)·1/(1 + x/4)', '1/4 − x/16 + x²/64 − x³/256 + o(x³)']]],
 ['p', 'Le ultime due hanno centro 0, ma non sono sviluppi noti: dentro c’è 3 o 4 invece di 1. Il trucco è <b>raccogliere per far comparire 1 +</b>.'],
 ['passi', '1/(5 + x) con centro 1, ordine 3', [['5 + x = 5 + 1 + (x − 1) = 6 + (x − 1)', 'faccio comparire x − 1'], ['= (1/6)·1/(1 + (x − 1)/6)', 'raccolgo 6'], ['y = (x − 1)/6 → 0: 1 − y + y² − y³ + o(y³)', 'sviluppo noto'], ['1/6 − (x − 1)/36 + (x − 1)²/216 − (x − 1)³/1296 + o((x − 1)³)', '1/6 moltiplica tutto']]],
 ['es', 'tre in fila (costruito)', 'Con h = x − x₀: log x in 2 all’ordine 2; cos x in π all’ordine 2; 1/x in 3 all’ordine 1.', ['log(2 + h) = log 2 + log(1 + h/2) = log 2 + h/2 − h²/8 + o(h²).', 'cos(π + h) = −cos h = −1 + h²/2 + o(h²).', '1/(3 + h) = (1/3)(1 − h/3 + o(h)) = 1/3 − h/9 + o(h).'], 'Controllo: per h = 0 danno log 2, −1 e 1/3.'],
 ['err', 'Dimenticare che il fattore raccolto moltiplica <b>tutti</b> i termini. 1/(4 + x) = 1/4 − x/4 + … è sbagliato: viene −x/16, perché c’è (1/4)·(x/4).'],
 ['idea', 'Con il seno e il coseno in punti come π/2, π, 2π, prima di usare l’addizione guarda gli angoli associati: sen(π/2 + h) = cos h, cos(π/2 + h) = −sen h. Una riga invece di quattro.'],
 ['ricorda', ['Le proprietà usate per e^x, sen, log.', 'Il trucco di raccogliere per avere 1 + y.', '1/(5 + x) con centro 1.', 'Il controllo per h = 0.', 'Quando servono davvero le derivate.']],
 ['prova', [['e^x con centro 1, ordine 2?', 'e + e·h + e·h²/2 + o(h²).'], ['sen x con centro π, ordine 3?', '−h + h³/6 + o(h³).'], ['1/(2 − x) in 0, ordine 2?', '1/2 + x/4 + x²/8 + o(x²).']]]
] },

'l38-3': { domanda: 'Ora so sviluppare sen(cos x)? E tg x senza quozienti?', pezzi: [
 ['p', 'Sì. Il problema di sen(cos x) era che cos x va a 1. Adesso hai lo sviluppo del seno <b>vicino a 1</b>, quindi il pezzo di dentro è h = cos x − 1, che va a 0. La composizione torna lecita.'],
 ['passi', 'sen(cos x) all’ordine 2', [['sen(1 + h) = sen 1 + cos 1·h + o(h)', 'sviluppo del seno con centro 1'], ['h = cos x − 1 = −x²/2 + o(x²)', 'h → 0'], ['o(h) = o(x²)', 'h è dell’ordine di x²'], ['sen 1 − (cos 1/2)·x² + o(x²)', 'risultato']]],
 ['p', 'A lezione lo sviluppo del seno arriva fino a h², e poi il termine viene buttato: h² va come x⁴/4, che è o(x²). Bastava l’ordine 1. Lo capivi prima: h comincia da x², quindi per arrivare a x² serve una sola potenza di h.'],
 ['p', 'In numeri: sen 1 è circa 0,841 e (cos 1)/2 circa 0,270. Quindi vicino a 0 la funzione vale circa 0,841 − 0,270·x².'],
 ['h', 'tg x a partire da arctg x'],
 ['p', 'L’idea: tg(arctg x) = x. Conosci arctg x = x − x³/3 + o(x³). Scrivi la tangente con i coefficienti incogniti e imponi l’uguaglianza.'],
 ['passi', 'coefficienti incogniti', [['tg y = a + by + cy² + dy³ + o(y³)', 'quattro incognite'], ['y = x − x³/3 + o(x³): a + bx − bx³/3 + cx² + dx³ + o(x³) = x', 'sostituisco'], ['a = 0, b = 1, c = 0', 'per l’unicità i coefficienti dei due lati coincidono'], ['x³: d − b/3 = 0, quindi d = 1/3', 'a destra x³ non c’è'], ['tg y = y + y³/3 + o(y³)', 'lo stesso trovato con il quoziente']]],
 ['fig', figSpecchio(), 'Funzioni inverse: grafici riflessi. All’ordine 3 il coefficiente cambia solo segno.'],
 ['p', 'La lezione trova i coefficienti ponendo x = 0, poi dividendo per x, poi ancora x = 0. È lo stesso ragionamento fatto un gradino alla volta.'],
 ['es', 'stesso metodo (costruito)', 'Trova lo sviluppo di arcsen x all’ordine 3 sapendo quello del seno.', ['arcsen è dispari: arcsen y = by + dy³ + o(y³).', 'y = sen x = x − x³/6 + o(x³): bx − bx³/6 + dx³ = x.', 'b = 1, d = 1/6.'], 'arcsen y = y + y³/6 + o(y³). Con y = 0,3: 0,3045; il valore vero è 0,3047.'],
 ['err', 'Usare d = 1/3 per tg e scriverlo anche per arctg. Sono opposti: tg sale sopra la retta (+1/3), arctg sta sotto (−1/3). Il disegno ti toglie il dubbio.'],
 ['idea', 'Prima di mettere incognite, usa la parità: per una funzione dispari a = 0 e c = 0 sono già decisi. Restano due conti.'],
 ['ricorda', ['Perché ora sen(cos x) si può fare.', 'Come si vede che basta l’ordine 1 in h.', 'Il metodo dei coefficienti incogniti.', 'Dove si usa l’unicità.', 'I segni di x³ in tg e arctg.']],
 ['prova', [['cos(cos x) all’ordine 2?', 'cos 1 + (sen 1)x²/2 + o(x²).'], ['log(1 + cos x) all’ordine 2?', 'log 2 − x²/4 + o(x²).'], ['tg x − arctg x comanda come?', '2x³/3.']]]
] },

'l39-1': { domanda: 'Che cosa sono senh, cosh e tgh, e perché si chiamano così?', pezzi: [
 ['p', 'Prendi e^x ed e^{−x}. La loro media è una funzione pari, la loro semidifferenza è dispari. Tutto qui: qualunque cosa di senh e cosh si ricava da queste due righe.'],
 ['f', 'cosh x = (e^x + e^{−x})/2, &nbsp; senh x = (e^x − e^{−x})/2, &nbsp; tgh x = senh x/cosh x', [['cosh', 'coseno iperbolico: pari, sempre ≥ 1'], ['senh', 'seno iperbolico: dispari, crescente, prende tutti i valori'], ['tgh', 'tangente iperbolica: dispari, sempre fra −1 e 1']]],
 ['fig', figIp(), 'cosh ha la forma di una catena appesa. tgh va a 1 e a −1 senza arrivarci.'],
 ['p', 'Per x grande e^{−x} sparisce: cosh x e senh x vanno tutte e due come e^x/2. Per questo tgh x → 1. Per x → −∞ comanda e^{−x} e tgh x → −1.'],
 ['h', 'Perché «iperboliche»'],
 ['p', 'Il punto (cos t, sen t) sta sulla circonferenza X² + Y² = 1. Il punto (cosh t, senh t) sta sull’<b>iperbole</b> X² − Y² = 1. In tutti e due i casi t è il doppio dell’area del settore fra l’asse X, la curva e il raggio.'],
 ['fig', figIper(), 'Solo il ramo destro, perché cosh t ≥ 1.'],
 ['tab', ['identità', 'e quella normale'], [['cosh²x <b>−</b> senh²x = 1', 'cos²x + sen²x = 1'], ['cosh 2x = cosh²x <b>+</b> senh²x', 'cos 2x = cos²x − sen²x'], ['senh 2x = 2·senh x·cosh x', 'sen 2x = 2·sen x·cos x']]],
 ['passi', 'la prima', [['cosh²x = (e^{2x} + 2 + e^{−2x})/4', 'e^x·e^{−x} = 1: da qui il 2'], ['senh²x = (e^{2x} − 2 + e^{−2x})/4', ''], ['differenza: 4/4 = 1', 'gli esponenziali si cancellano']]],
 ['p', 'Le altre due si verificano nello stesso modo: sommando i quadrati spariscono i 2, moltiplicando esce (e^{2x} − e^{−2x})/2.'],
 ['es', 'da un valore all’altro (costruito)', 'senh x = 3/4. Quanto valgono cosh x, tgh x e e^x?', ['cosh²x = 1 + 9/16 = 25/16, e cosh > 0: 5/4.', 'tgh x = (3/4)/(5/4) = 3/5.', 'e^x = cosh x + senh x = 2.'], '5/4, 3/5, 2. Quindi x = log 2.'],
 ['err', 'Scrivere cosh²x + senh²x = 1 per abitudine. In x = 0 torna (1 + 0), e l’errore passa inosservato. In x = 1 no: vale cosh 2, circa 3,76.'],
 ['idea', 'e^x = cosh x + senh x: ogni esponenziale si spezza nella sua parte pari e nella sua parte dispari. È il modo più rapido per ricordare le definizioni.'],
 ['ricorda', ['Le tre definizioni.', 'Parità e limiti di ciascuna.', 'Le tre identità, con i segni giusti.', 'La dimostrazione della prima.', 'Che cosa c’entra l’iperbole.']],
 ['prova', [['cosh 0 e senh 0?', '1 e 0.'], ['cosh(log 3)?', '(3 + 1/3)/2 = 5/3.'], ['tgh x = 1 ha soluzioni?', 'No: è sempre minore di 1.']]]
] },

'l39-2': { domanda: 'Come si derivano e si sviluppano le funzioni iperboliche?', pezzi: [
 ['p', 'Meglio di quelle normali: <b>nessun segno meno</b>. Derivando e^{−x} esce un −, e quello scambia la semisomma con la semidifferenza. Fine.'],
 ['tab', ['f', 'f′', 'attenzione'], [['senh x', 'cosh x', ''], ['cosh x', '<b>+</b>senh x', 'cos x invece dà −sen x'], ['tgh x', '1/cosh²x = <b>1 − tgh²x</b>', 'tg x invece dà 1 + tg²x']]],
 ['passi', 'la derivata di tgh', [['(cosh x·cosh x − senh x·senh x)/cosh²x', 'regola del quoziente'], ['= 1/cosh²x', 'cosh² − senh² = 1'], ['oppure: 1 − senh²x/cosh²x = 1 − tgh²x', 'divido termine a termine']]],
 ['h', 'Gli sviluppi'],
 ['p', 'Scrivi e^x ed e^{−x}, che ha gli stessi termini con segni alterni. Sommando restano le potenze pari, sottraendo le dispari.'],
 ['f', 'cosh x = 1 + x²/2! + x⁴/4! + …, &nbsp; senh x = x + x³/3! + x⁵/5! + …', [['come cos e sen', 'stesse potenze e stessi fattoriali'], ['differenza', 'tutti i segni sono +']]],
 ['fig', figCC(), 'Stessa parabola, girata: cosh sale come 1 + x²/2, cos scende come 1 − x²/2.'],
 ['h', 'tgh all’ordine 3'],
 ['p', 'La lezione si ferma all’ordine 2, tgh x = x + o(x²), e lascia l’ordine 3 come esercizio. Provaci prima di leggere: è identico a tg x.'],
 ['passi', 'l’esercizio lasciato a lezione', [['1/cosh x = 1/(1 + y), y = x²/2 + o(x²)', 'y → 0'], ['= 1 − x²/2 + o(x²)', '1/(1 + y) = 1 − y + o(y)'], ['(x + x³/6 + o(x³))(1 − x²/2 + o(x²))', 'prodotto'], ['x + x³/6 − x³/2 = x − x³/3 + o(x³)', 'come tg x, con il segno cambiato']]],
 ['es', 'un limite (costruito)', '(x·cosh x − senh x)/(x − tgh x) per x → 0.', ['Sotto: x − x + x³/3 + o(x³) = x³/3 + o(x³).', 'Sopra: x + x³/2 − x − x³/6 + o(x³) = x³/3 + o(x³).'], '1.'],
 ['err', 'Mettere un meno nella derivata di cosh. Controllo immediato: per x > 0 cosh cresce, quindi la derivata deve essere positiva, e senh x lo è.'],
 ['idea', 'Negli sviluppi, per passare da «normale» a «iperbolico» basta togliere i segni alterni: sen → senh, cos → cosh. Per tg → tgh succede il contrario: x³/3 prende un meno.'],
 ['ricorda', ['Le tre derivate.', 'Da dove viene 1 − tgh²x.', 'Gli sviluppi di cosh e senh.', 'tgh x all’ordine 3.', 'Le differenze con sen, cos, tg.']],
 ['prova', [['(cosh(x²))′?', '2x·senh(x²).'], ['(log(cosh x))′?', 'tgh x.'], ['(cosh x − 1)/x² per x → 0?', '1/2.']]]
] },

'l39-3': { domanda: 'Come si trova la formula dell’inversa di cosh?', pezzi: [
 ['p', 'cosh su tutto ℝ non è iniettiva: vale lo stesso in x e in −x. Ne prendi metà, quella con x ≥ 0. Lì cresce da 1 a +∞, quindi cosh: [0, +∞[ → [1, +∞[ è invertibile.'],
 ['p', 'Scrivere l’inversa vuol dire: dato y ≥ 1, trovare x ≥ 0 con cosh x = y. È un’equazione, e si riduce a una di secondo grado.'],
 ['passi', 'ricavare x da y', [['(e^x + e^{−x})/2 = y', 'definizione'], ['z = e^x: z + 1/z = 2y', 'e^{−x} = 1/z'], ['z² − 2yz + 1 = 0', 'moltiplico per z > 0'], ['z = y ± √(y² − 1)', 'esiste perché y ≥ 1'], ['z = y + √(y² − 1)', 'x ≥ 0 vuol dire z ≥ 1: serve il segno +'], ['x = log(y + √(y² − 1))', 'x = log z']]],
 ['slide', 'La lezione 39 (p. 5) motiva il segno + con «z ≥ 1 perché è e^x con <b>x ≥ 1</b>». È una svista: qui x ≥ <b>0</b>, l’insieme scelto all’inizio. Da x ≥ 0 viene proprio z ≥ 1, e la conclusione è giusta.'],
 ['p', 'E la soluzione con il meno? Il prodotto delle due radici è 1, quindi y − √(y² − 1) = 1/(y + √(y² − 1)). Il suo logaritmo è l’opposto dell’altro: è la soluzione <b>negativa</b>, −x. Non è sbagliata, è quella dell’altra metà del grafico.'],
 ['fig', figInv(), 'Metà di cosh e la sua inversa. L’inversa parte da (1, 0) con tangente verticale.'],
 ['p', 'La tangente verticale in 1 si spiega con la regola dell’inversa: la derivata di cosh in 0 è senh 0 = 0, e 1/0 non esiste.'],
 ['int', 'Per senh il conto è lo stesso e più comodo, perché è già iniettiva su tutto ℝ: z² − 2yz − 1 = 0, z = y + √(y² + 1), quindi l’inversa è log(y + √(y² + 1)) per ogni y reale.'],
 ['es', 'con i numeri (costruito)', 'Risolvi cosh x = 5/4.', ['√(25/16 − 1) = √(9/16) = 3/4.', 'x = log(5/4 + 3/4) = log 2.', 'L’altra soluzione è l’opposta: log(5/4 − 3/4) = log(1/2).'], 'x = ±log 2.'],
 ['err', 'Dare una sola soluzione a cosh x = y. L’<b>inversa</b> dà quella positiva, ma l’<b>equazione</b> per y > 1 ne ha due. Sono domande diverse.'],
 ['idea', 'La sostituzione z = e^x risolve quasi tutte le equazioni con senh e cosh. Ricordati di scartare i valori z ≤ 0: e^x non li prende.'],
 ['ricorda', ['Dominio e arrivo che rendono cosh invertibile.', 'La sostituzione z = e^x.', 'Perché si sceglie il +.', 'La formula finale.', 'Che cosa rappresenta la soluzione con il −.']],
 ['prova', [['cosh x = 1/2 ha soluzioni?', 'No: cosh x ≥ 1.'], ['cosh x = 1?', 'Solo x = 0.'], ['La formula in y = 1?', 'log 1 = 0: giusto.']]]
] },

'l40-1': { domanda: 'Che cos’è la parte principale di una funzione?', pezzi: [
 ['p', 'È il termine che comanda. Se f è un gruppo di persone che tirano la stessa corda, la parte principale è quella che decide da che parte si va. Ma dipende <b>da dove guardi</b>: vicino a 0 comandano le potenze basse, all’infinito quelle alte.'],
 ['f', 'f(x) = c·x^k + o(x^k), c ≠ 0 &nbsp; ⇒ &nbsp; parte principale <b>c·x^k</b>', [['x → 0', 'k è il grado più basso che sopravvive'], ['x → +∞', 'k è il grado più alto'], ['k, per x → 0', 'si chiama <b>ordine di infinitesimo</b>, se k > 0']]],
 ['fig', figPP(), 'La stessa funzione 2x² − 3x: vicino a 0 si comporta come −3x, lontano come 2x².'],
 ['p', 'L’ordine di infinitesimo dice <b>quanto in fretta</b> f va a 0. Ordine 4 vuol dire «come x⁴». Più è alto, più la funzione è schiacciata sull’asse vicino a 0.'],
 ['h', 'Con Taylor'],
 ['p', 'Per x → 0, se f è regolare, la parte principale è il <b>primo termine non nullo</b> del suo sviluppo. Il lavoro è andare abbastanza avanti da vederlo.'],
 ['passi', 'sen(x² + x³) − x²·e^x, della lezione', [['sen y = y + o(y²), y = x² + x³', 'y² va come x⁴'], ['sen(…) = x² + x³ + o(x⁴)', ''], ['x²e^x = x²(1 + x + x²/2 + o(x²)) = x² + x³ + x⁴/2 + o(x⁴)', ''], ['differenza: −x⁴/2 + o(x⁴)', 'x² e x³ si cancellano']]],
 ['p', 'Parte principale −x⁴/2, ordine 4. Se ti fermavi all’ordine 2 o 3 ottenevi solo o(x³): «non basta», vai avanti.'],
 ['es', 'due ordini (costruito)', 'Parte principale per x → 0 di x − tgh x e di e^x − 1 − log(1 + x).', ['x − (x − x³/3) = x³/3 + o(x³).', '(x + x²/2) − (x − x²/2) + o(x²) = x² + o(x²).'], 'x³/3, ordine 3. x², ordine 2. Quindi il quoziente della prima sulla seconda tende a 0.'],
 ['err', 'Trovare la parte principale di una <b>somma</b> sommando le parti principali. Funziona solo se non si cancellano. In sen x − x le due parti principali danno 0, e 0 non è una parte principale: quella vera è −x³/6.'],
 ['idea', 'Nei prodotti e nei quozienti invece va benissimo: la parte principale di f·g è il prodotto delle due. Per questo un limite con tutto moltiplicato si fa a mente.'],
 ['ricorda', ['La definizione, per x → 0 e per x → +∞.', 'L’ordine di infinitesimo.', 'Come si trova con Taylor.', 'L’esempio che dà −x⁴/2.', 'Somme no, prodotti sì.']],
 ['prova', [['3x⁵ − x² + 4x³ per x → 0?', '−x².'], ['E per x → +∞?', '3x⁵.'], ['Ordine di infinitesimo di x·sen²x?', '3.']]]
] },

'l40-2': { domanda: 'Come si studia una differenza di radici moltiplicata per x^α?', pezzi: [
 ['p', 'Trova la parte principale della differenza, che sarà c·x^k. Poi x^α si somma all’esponente, e tutto si decide confrontando α con un numero. Il metodo è lo stesso per x → 0 e per x → +∞, ma all’infinito c’è una mossa in più.'],
 ['passi', '((1 + x + x²)^{1/11} − (1 + x − x²)^{1/11})/x^α, x → 0⁺, α > 0', [['(1 + y)^{1/11} = 1 + y/11 − (5/121)y² + o(y²)', '(1/11)(−10/11)/2 = −5/121'], ['y = x + x²: 1 + x/11 + x²/11 − 5x²/121 + o(x²)', 'y² = x² + o(x²)'], ['y = x − x²: 1 + x/11 − x²/11 − 5x²/121 + o(x²)', ''], ['differenza: 2x²/11 + o(x²)', 'sopravvive solo il termine con segni opposti'], ['quoziente: x^{2−α}(2/11 + …)', '']]],
 ['p', 'Risposta: +∞ se α > 2, 2/11 se α = 2, 0 se 0 < α < 2.'],
 ['h', 'All’infinito: prima raccogli'],
 ['p', 'Per x → +∞ gli sviluppi in 0 non si applicano alla x. Raccogli la potenza più alta: dentro resta 1 + qualcosa che va a 0, e lì lo sviluppo è lecito.'],
 ['passi', 'x^α((1 + x² + x)^{1/11} − (1 + x² − x)^{1/11}), x → +∞', [['(x²(1 + 1/x + 1/x²))^{1/11} = x^{2/11}(1 + 1/x + 1/x²)^{1/11}', 'raccolgo x²'], ['(1 + 1/x + 1/x²)^{1/11} = 1 + 1/(11x) + o(1/x)', 'y = 1/x + 1/x² → 0'], ['l’altra: 1 − 1/(11x) + o(1/x)', ''], ['differenza: x^{2/11}(2/(11x) + o(1/x))', ''], ['totale: x^{α + 2/11 − 1}(2/11 + …)', 'esponente α − 9/11']]],
 ['p', 'Risposta: +∞ se α > 9/11, 2/11 se α = 9/11, 0 se α < 9/11.'],
 ['fig', figAlfa(), 'Due esercizi, stessa struttura: un valore critico, e lì il coefficiente della parte principale.'],
 ['es', 'con radici di indice diverso (costruito)', 'Per x → +∞ trova la parte principale di √(x² + 4x) − ∛(x³ + 3x²).', ['√(x² + 4x) = x(1 + 4/x)^{1/2} = x + 2 + o(1).', '∛(x³ + 3x²) = x(1 + 3/x)^{1/3} = x + 1 + o(1).'], 'La differenza tende a 1. Qui razionalizzare sarebbe stato molto scomodo.'],
 ['err', 'Per x → +∞ scrivere (1 + x + x²)^{1/11} = 1 + (x + x²)/11 + …. Lì y = x + x² va all’infinito: lo sviluppo non vale. Il primo passo è sempre raccogliere.'],
 ['idea', 'Se le due radici cominciano uguali, il termine che conta è il primo in cui <b>differiscono</b>. Guardando i segni dentro la radice lo vedi prima di fare i conti.'],
 ['ricorda', ['Lo schema: parte principale, poi esponente.', 'Perché nel primo esercizio serve l’ordine 2.', 'La mossa in più per x → +∞.', 'I due valori critici.', 'Che cosa vale il limite nel caso critico.']],
 ['prova', [['(√(1 + x) − √(1 − x))/x per x → 0?', '1.'], ['x(√(x² + 1) − x) per x → +∞?', '1/2.'], ['x^α·(√(x + 1) − √x) finito e non nullo per?', 'α = 1/2, limite 1/2.']]]
] },

'l40-3': { domanda: 'Come si attacca un esercizio con (cos(1/n))^n e un parametro?', pezzi: [
 ['p', 'È l’esercizio completo: potenza, logaritmo, esponenziale, parametro. Ma ogni passo è già noto. La sola scelta vera è <b>l’ordine</b>, e te la dice il fattore davanti: con n² davanti, dentro serve arrivare a 1/n².'],
 ['p', 'Il testo: n²·((cos(1/n))^n − 1 − a/n) per n → +∞, al variare di a ∈ ℝ.'],
 ['h', 'Primo giro, a ordine basso'],
 ['passi', '', [['(cos(1/n))^n = e^{n·log(cos(1/n))}', 'forma esponenziale'], ['log(cos(1/n)) = −1/(2n²) + o(1/n²)', 'cos(1/n) = 1 − 1/(2n²) + …'], ['n·(…) = −1/(2n) + o(1/n)', ''], ['e^{…} = 1 − 1/(2n) + o(1/n)', ''], ['n²·(−(1/2 + a)/n + o(1/n)) = n·(−(1/2 + a) + o(1))', 'tolgo 1 e a/n']]],
 ['p', 'Se a < −1/2 la parentesi è positiva: +∞. Se a > −1/2: −∞. Se a = −1/2 resta n·o(1), che non si sa. Per quel solo valore bisogna tornare indietro.'],
 ['h', 'Secondo giro, ordine 2'],
 ['passi', '', [['cos(1/n) = 1 − 1/(2n²) + o(1/n³)', 'l’ordine gratis del coseno'], ['log(cos(1/n)) = −1/(2n²) + o(1/n³)', 'il termine y²/2 è dell’ordine di 1/n⁴'], ['n·(…) = −1/(2n) + o(1/n²)', 'ora l’errore è abbastanza piccolo'], ['e^{y} = 1 + y + y²/2 + o(y²): 1 − 1/(2n) + 1/(8n²) + o(1/n²)', 'y²/2 = 1/(8n²)'], ['con a = −1/2: n²·(1/(8n²) + o(1/n²)) → 1/8', '']]],
 ['fig', figSuc(), 'Il caso a = −1/2 è un equilibrio: basta poco e la successione scappa.'],
 ['p', '<b>Risposta:</b> +∞ per a < −1/2, 1/8 per a = −1/2, −∞ per a > −1/2.'],
 ['es', 'stesso schema (costruito)', 'n²·(n·log(1 + 1/n) − 1 − a/n) al variare di a.', ['log(1 + 1/n) = 1/n − 1/(2n²) + 1/(3n³) + o(1/n³).', 'n·log(…) = 1 − 1/(2n) + 1/(3n²) + o(1/n²).', 'n²·(−(1/2 + a)/n + 1/(3n²) + o(1/n²)).'], '+∞ per a < −1/2, 1/3 per a = −1/2, −∞ per a > −1/2.'],
 ['err', 'Con a = −1/2, dal primo giro, scrivere n·o(1) = 0. È un ∞·0 vero e proprio: qui fa 1/8, in un altro esercizio potrebbe fare qualunque cosa.'],
 ['idea', 'Risparmia un giro: davanti c’è n², quindi dichiara subito «mi serve l’errore o(1/n²)» e risali. Fuori dal logaritmo o(1/n²), dentro, dove si moltiplica per n, o(1/n³).'],
 ['ricorda', ['Come il fattore davanti decide l’ordine.', 'La forma esponenziale.', 'Perché il primo giro non basta per a = −1/2.', 'Dove si usa l’ordine gratis del coseno.', 'La risposta completa nei tre casi.']],
 ['prova', [['n(cos(1/n) − 1)?', '0: va come −1/(2n).'], ['(cos(1/n))^{n²}?', 'e^{−1/2}.'], ['n²(cos(1/n) − 1 − a/n) finito per?', 'a = 0, limite −1/2.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
