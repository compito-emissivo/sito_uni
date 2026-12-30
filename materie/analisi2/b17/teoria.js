/* Teoria del Blocco 17 (Analisi 1, 2° semestre) · lezioni 106-108 della prof.ssa Ghisi, anno 2025/26: funzioni definite da un integrale. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, s = T.scritta, C = T.C, L = T.linea, D = g.AnDis, M = Math;
function G(o) { return D.piano(Object.assign({ w: 330, h: 200, nx: 'x', ny: '' }, o)); }
function scat(x, y, w, t, c, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (h || 32) + '" rx="8" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '"/>' + s(x + w / 2, y + (h || 32) / 2 + 5, t, { a: 'middle', b: 1, g: 13.5 }); }
/* primitiva numerica (Simpson) per disegnare le funzioni integrali */
function int(f, a, b) { var n = 60, h = (b - a) / n, z = f(a) + f(b), i; for (i = 1; i < n; i++) z += (i % 2 ? 4 : 2) * f(a + i * h); return z * h / 3; }
function figCont() { function f(t) { return 0.6 + 0.35 * M.sin(1.6 * t) + 0.1 * t; } return G({ h: 200, nx: 't', alt: 'Area sotto f da a fino a x: spostando x a destra si aggiunge una striscia alta f(x).', x: [-0.4, 4.6], y: [-0.22, 1.75], tx: [[0.6, 'a'], [3, 'x']], aree: [{ f: f, da: 0.6, a: 3, c: C.p }, { f: f, da: 3, a: 3.25, c: C.s }], curve: [{ f: f, da: 0.1, a: 4.2, c: C.p }], testi: [[1.25, 0.4, 'F(x)', { c: C.p, b: 1, g: 16 }], [0.9, 1.5, 'striscia nuova: alta f(x)', { c: C.s, b: 1 }]] }); }
function figE2() { function F(x) { return int(function (t) { return M.exp(t * t); }, 0, x); } return G({ h: 215, nx: 'x', alt: 'Grafico della funzione integrale di e alla t quadro: dispari, crescente, con flesso in 0.', x: [-1.9, 1.9], y: [-3.3, 3.3], curve: [{ f: F, da: -1.32, a: 1.32, c: C.p }, { f: function (x) { return x; }, da: -1.6, a: 1.6, c: C.mu, w: 1.5 }], testi: [[-1.8, 2.3, 'convessa a destra,', { c: C.p }], [-1.8, 1.8, 'concava a sinistra', { c: C.p }], [0.5, -1.6, 'tangente y = x', { c: C.mu }]] }); }
function figLog() { var A = [], B = [], x; function lg(t) { return 1 / M.log(t) / M.log(t); } function F(x) { return int(function (u) { var e = M.exp(u); return e / u / u; }, M.log(2), M.log(x)); } return G({ h: 225, nx: 'x', alt: 'La funzione integrale di 1 su logaritmo al quadrato resta sotto la retta y = x e scende a meno infinito in 1.', x: [-0.5, 7], y: [-3.6, 5.6], tx: [[2, '2'], [M.E, 'e', 1]], seg: [[1, -3.4, 1, 5.2, C.d, 1]], curve: [{ f: F, da: 1.24, a: 6.6, c: C.p }, { f: function (x) { return x; }, da: 0, a: 5.2, c: C.s, w: 2 }], punti: [[2, 0, C.p]], testi: [[1.25, 4.6, 'y = x', { c: C.s, b: 1 }], [3.4, -1.6, 'F non tocca la retta', { c: C.p, b: 1 }], [3.4, -2.3, 'x = 1: asintoto', { c: C.d, b: 1 }]] }); }
function figEstr() { function f(t) { return 0.5 + 0.12 * t; } return G({ h: 190, nx: 't', alt: 'L’area fra a(x) e b(x): a destra si guadagna una striscia, a sinistra se ne perde una.', x: [-0.3, 5.6], y: [-0.22, 1.7], tx: [[1.2, 'a(x)'], [4, 'b(x)']], aree: [{ f: f, da: 1.45, a: 4, c: C.p }, { f: f, da: 4, a: 4.35, c: C.ok }, { f: f, da: 1.2, a: 1.45, c: C.d }], curve: [{ f: f, da: 0.2, a: 5.2, c: C.p }], testi: [[3.1, 1.35, 'guadagno b′·g(b)', { c: C.ok, b: 1 }], [0.15, 1.35, 'perdo a′·g(a)', { c: C.d, b: 1 }]] }); }
function figHop() { var h = scat(66, 6, 200, 'limite con F(x)', C.p) + T.freccia(120, 42, 84, 66, C.s) + T.freccia(212, 42, 248, 66, C.ok) + scat(6, 70, 154, '0/0 oppure ∞/∞', C.s) + scat(172, 70, 154, 'x vicino a 0', C.ok) + T.freccia(83, 106, 83, 126, C.s) + T.freccia(249, 106, 249, 126, C.ok) + scat(6, 130, 154, 'Hôpital: F′ = f', C.s) + scat(172, 130, 154, 'Taylor, e integro', C.ok); return T.svg(332, 170, 'Due strade per i limiti: Hôpital oppure lo sviluppo dell’integranda.', h); }
function figCoda() { function f(t) { return 1.6 * M.exp(-0.7 * t); } return G({ h: 190, nx: 't', alt: 'Sotto una funzione con area totale finita, il pezzo fra a(x) e b(x) spostato a destra diventa piccolissimo.', x: [-0.4, 7.6], y: [-0.22, 1.9], tx: [[1, 'a'], [2.4, 'b'], [4.4, 'a'], [6.6, 'b']], aree: [{ f: f, da: 1, a: 2.4, c: C.s }, { f: f, da: 4.4, a: 6.6, c: C.ok }], curve: [{ f: f, da: 0, a: 7.2, c: C.p }], testi: [[2.1, 1.55, 'gli estremi vanno a +∞:', { b: 1 }], [2.1, 1.28, 'resta la coda, che va a 0', { c: C.ok, b: 1 }]] }); }
function figRic() { function F(x) { return int(function (t) { return M.exp(-t * t); }, 0, x); } var S = [], x = 1.9, y, i; S.push([x, 0, x, F(x), C.ok, 1]); for (i = 0; i < 5; i++) { y = F(x); if (i) S.push([x, x, x, y, C.ok, 0, 2]); S.push([x, y, y, y, C.ok, 0, 2]); x = y; } return G({ h: 205, nx: 'x', alt: 'La funzione integrale di e alla meno t quadro sta sotto la retta y = x: la scaletta scende verso 0.', x: [-0.3, 2.6], y: [-0.2, 1.75], tx: [[1.9, 'x₀']], curve: [{ f: F, da: 0, a: 2.4, c: C.p }, { f: function (x) { return x; }, da: 0, a: 1.6, c: C.mu, w: 1.5 }], seg: S, testi: [[0.15, 1.45, 'f sotto y = x: scende', { c: C.ok, b: 1 }], [1.95, 1.05, 'y = f(x)', { c: C.p, b: 1 }]] }); }

SITO.teoria('analisi2', 'b17', {
'l17a': { filo: 'Certi integrali non si sanno scrivere con le funzioni note. Poco male: definiscono una <b>funzione nuova</b>, e di quella sai subito la derivata.' },
'l17b': { filo: 'Una funzione integrale entra ovunque entrasse una funzione normale: nei <b>limiti</b>, negli sviluppi, nelle ricorrenze. L’integrale non si calcola mai.' },

'l17a-1': { domanda: 'Come studi una funzione che è scritta come un integrale e non si può calcolare?', pezzi: [
 ['p', 'Come tutte le altre, con un vantaggio enorme: la <b>derivata te la danno</b>. È l’integranda. Pensa a un contatore dell’acqua: F è il totale, f è quanto esce in quel momento.'],
 ['f', 'F(x) = ∫_{a}^{x} f(t) dt   ⇒   F(a) = 0,  F′(x) = f(x)', [['ipotesi', 'f continua (teorema fondamentale)'], ['x', 'la variabile è l’estremo; t serve solo a integrare']]],
 ['fig', figCont(), 'Se x avanza di poco, l’area cresce di una striscia alta f(x).'],
 ['tab', ['di F vuoi', 'guardi'], [['monotonia', 'segno di f'], ['convessità', 'segno di f′'], ['segno', 'segno di f, e se x è prima o dopo a'], ['limite a +∞', 'integrale improprio'], ['simmetria, con a = 0', 'f pari → F dispari; f dispari → F pari']]],
 ['es', 'studio completo (da lezione)', 'F(x) = ∫_{0}^{x} e^{t²} dt.', ['Definita su tutto ℝ, F(0) = 0. e^{t²} è pari: F è dispari.', 'F′ = e^{x²} > 0: cresce sempre. Positiva per x > 0.', 'F″ = 2x·e^{x²}: flesso in 0, convessa per x > 0.', 'e^{t²} ≥ 1, quindi F(x) ≥ x → +∞.'], 'Grafico qui sotto, senza una primitiva.'],
 ['fig', figE2(), 'F(x) = ∫_{0}^{x} e^{t²} dt.'],
 ['es', 'il segno prima di a (da lezione)', 'F(x) = ∫_{1}^{x} e^{t}/√t dt, x > 0.', ['Integranda positiva: F > 0 per x > 1, F(1) = 0.', 'Per x < 1 gli estremi sono invertiti: F < 0.', 'F″ = e^{x}·(x − 1/2)/x^{3/2}: flesso in 1/2.'], 'Cresce sempre, concava fino a 1/2 e poi convessa.'],
 ['err', 'Dire «integranda positiva, quindi F positiva». Vale solo <b>a destra</b> di a. A sinistra vai all’indietro e il segno si ribalta.'],
 ['ricorda', ['F(a) = 0.', 'F′ = f.', 'La tabella.', 'Il segno prima di a.', 'Pari e dispari.']],
 ['prova', [['F(x) = ∫_{2}^{x} sen(t²) dt: F′(x)?', 'sen(x²).'], ['F(x) = ∫_{0}^{x} t³·e^{t²} dt è pari o dispari?', 'Pari: l’integranda è dispari.'], ['F(x) = ∫_{0}^{x} (3 + cos t) dt: limite a +∞?', '+∞, perché l’integranda è ≥ 2.']]]
] },

'l17a-2': { domanda: 'Fin dove è definita una funzione integrale?', pezzi: [
 ['p', 'Parti da a e cammini. Se incontri un punto dove f esplode, chiedi: l’integrale fino a lì <b>converge</b>? Se sì arrivi, se no ti fermi prima. E non puoi saltare dall’altra parte.'],
 ['tab', ['integranda, vicino al punto', 'integrale', 'F'], [['e^{t}/√t in 0', 'converge, come 1/√t', 'ha limite finito in 0'], ['1/log²t in 1', 'diverge, come 1/(t − 1)²', 'va a ±∞ in 1']]],
 ['es', 'il dominio (da lezione)', 'F(x) = ∫_{2}^{x} 1/log²t dt.', ['Partenza da 2: per x > 1 nessun problema.', 'Con t = 1 + y: log²(1 + y) è circa y², e 1/y² non è integrabile in 0.', 'Per x → 1⁺ gli estremi sono invertiti: F → −∞.'], 'Dominio ]1, +∞[. Che 1/log²t esista anche fra 0 e 1 non serve: lì non ci si arriva.'],
 ['p', 'Per x → +∞ diverge: t/log²t → +∞, quindi 1/log²t batte 1/t. Crescente, concava, valori da −∞ a +∞: ogni valore è preso <b>una volta sola</b>.'],
 ['h', 'Contare le soluzioni'],
 ['passi', 'F(x) = x ha soluzioni? (da lezione)', [['g(x) = F(x) − x', 'sposto tutto da una parte'], ['g′ = 1/log²x − 1 > 0 ⇔ log²x < 1', 'con x > 1: 1 < x < e'], ['g(e) è il massimo', 'cresce fino a e, poi scende'], ['F(e) ≤ (e − 2)/log²2 < e', 'l’integranda sta sotto il suo valore in 2'], ['g(e) < 0', 'quindi g < 0 ovunque: nessuna soluzione']]],
 ['fig', figLog(), 'La curva si avvicina alla retta y = x, ma non arriva a toccarla.'],
 ['p', 'La mossa che conta è la quarta riga: F(e) non lo sai calcolare, ma lo sai <b>stimare</b>. Base per altezza massima: (e − 2) per 1/log²2, circa 1,5.'],
 ['err', 'Scrivere il dominio come «dove f è definita»: ]0, 1[ ∪ ]1, +∞[. Il dominio di F è un <b>intervallo</b> che contiene a.'],
 ['ricorda', ['Parto da a.', 'Converge o diverge nel punto.', 'Non si salta.', 'g(x) = F(x) − x.', 'Stima base per altezza.']],
 ['prova', [['Dominio di ∫_{0}^{x} 1/(t − 3) dt?', ']−∞, 3[.'], ['Dominio di ∫_{1}^{x} 1/√t dt?', '[0, +∞[: in 0 converge.'], ['∫_{0}^{x} e^{t²} dt = 5: quante soluzioni?', 'Una: F è biunivoca da ℝ in ℝ.']]]
] },

'l17a-3': { domanda: 'E se si muovono tutti e due gli estremi?', pezzi: [
 ['p', 'Conti quello che <b>guadagni</b> a destra e togli quello che <b>perdi</b> a sinistra. Ogni striscia è alta g nell’estremo, e larga quanto l’estremo si sposta.'],
 ['f', 'F(x) = ∫_{a(x)}^{b(x)} g(t) dt   ⇒   F′(x) = b′(x)·g(b(x)) − a′(x)·g(a(x))', [['ipotesi', 'g continua, a e b derivabili']]],
 ['fig', figEstr(), 'Una striscia in più a destra, una in meno a sinistra.'],
 ['passi', 'Da dove viene', [['F(x) = G(b(x)) − G(a(x))', 'G primitiva di g: esiste, anche se non la sai scrivere'], ['(G(b(x)))′ = g(b(x))·b′(x)', 'derivata della composta'], ['F′ = b′·g(b) − a′·g(a)', 'sottraggo']]],
 ['es', 'due multipli (da lezione)', 'F(x) = ∫_{2x}^{3x} e^{t²} dt.', ['b = 3x: 3·e^{9x²}.', 'a = 2x: 2·e^{4x²}.'], 'F′ = 3·e^{9x²} − 2·e^{4x²}.'],
 ['es', 'potenze (da lezione)', 'F(x) = ∫_{x²}^{x⁴} arctg t dt.', ['b′ = 4x³, a′ = 2x.'], 'F′ = 4x³·arctg(x⁴) − 2x·arctg(x²).'],
 ['es', 'seno e coseno (da lezione)', 'F(x) = ∫_{sen x}^{cos x} sen(t²) dt.', ['b′ = −sen x, a′ = cos x.'], 'F′ = −sen x·sen(cos²x) − cos x·sen(sen²x).'],
 ['p', 'Caso particolare utile: ∫_{x}^{0} g = −∫_{0}^{x} g, e la derivata è <b>−g(x)</b>.'],
 ['err', 'Dimenticare b′ e a′. La derivata di ∫_{0}^{x³} cos(t²) dt non è cos(x⁶): manca il <b>3x²</b>.'],
 ['ricorda', ['La formula.', 'Guadagno meno perdita.', 'Sostituire l’estremo in g.', 'Moltiplicare per la derivata dell’estremo.', 'Estremo in basso: segno −.']],
 ['prova', [['Derivata di ∫_{0}^{2x} g?', '2·g(2x).'], ['Derivata di ∫_{x}^{x+1} g?', 'g(x + 1) − g(x).'], ['Se g è periodica di periodo 1, quella derivata?', '0: l’integrale su un periodo non dipende da dove parti.']]]
] },

'l17b-1': { domanda: 'Come fai il limite di qualcosa che contiene un integrale che non sai fare?', pezzi: [
 ['p', 'O lo <b>derivi</b>, con Hôpital, e l’integrale sparisce. O sviluppi l’integranda con <b>Taylor</b> e integri un polinomio.'],
 ['fig', figHop(), 'Le due strade.'],
 ['es', 'Hôpital (da lezione)', 'Limite per x → +∞ di e^{−x}·∫_{1}^{x} e^{t}/√t dt.', ['Lo scrivo F(x)/e^{x}: è ∞/∞.', 'F′/e^{x} = (e^{x}/√x)/e^{x} = 1/√x.'], 'Tende a 0.'],
 ['es', 'due strade, stesso risultato (corretto da qui)', 'Limite per x → 0 di (∫_{0}^{x} e^{t²} dt − x)/(arctg x − x).', ['Hôpital: (e^{x²} − 1)/(1/(1 + x²) − 1).', 'Sotto: 1/(1 + x²) − 1 = −x²/(1 + x²).', 'Resta −(1 + x²)·(e^{x²} − 1)/x² → −1.', 'Con Taylor: sopra x³/3, sotto −x³/3.'], '−1.'],
 ['slide', 'Lezione 106, p. 2: il risultato scritto è 1, ma si è perso un segno. 1 − 1 − x² vale <b>−x²</b>, quindi il limite è −1. Torna anche a occhio: sopra è positivo, sotto è negativo.'],
 ['h', 'Taylor'],
 ['f', 'g continua, g(t) = o(t^{k})   ⇒   ∫_{0}^{x} g(t) dt = o(x^{k+1})', [['si dimostra', 'con Hôpital, dividendo per x^{k+1}'], ['in pratica', 'si integra termine a termine, o-piccolo compreso']]],
 ['es', 'ordine 7 (da lezione)', 'F(x) = ∫_{0}^{x} e^{−t²} dt.', ['e^{−t²} = 1 − t² + t⁴/2 − t⁶/6 + o(t⁶).', 'Integro ogni pezzo.'], 'F(x) = x − x³/3 + x⁵/10 − x⁷/42 + o(x⁷).'],
 ['es', 'ordine 20 (da lezione)', 'F(x) = ∫_{0}^{x} sen(t⁴) dt.', ['sen(t⁴) = t⁴ − t^{12}/6 + t^{20}/5! + o(t^{20}).', 'Integrando: x⁵/5 − x^{13}/78 + x^{21}/(21·5!).', 'Il terzo ha grado 21: all’ordine 20 non si scrive.'], 'F(x) = x⁵/5 − x^{13}/78 + o(x^{20}).'],
 ['slide', 'Lezione 107, p. 2: integrando t^{20} si divide per <b>21</b>, non per 20. Non cambia il risultato, perché quel termine viene poi assorbito in o(x^{20}).'],
 ['err', 'Fare il contrario, cioè <b>derivare</b> un o-piccolo. x^{10} + x^{15}·sen(1/x^{10}) è o(x⁹), ma nella derivata c’è −10x⁴·cos(1/x^{10}), che non è o(x⁸).'],
 ['ricorda', ['Hôpital: F′ = f.', 'Taylor: sviluppo e integro.', 'o(t^{k}) diventa o(x^{k+1}).', 'Derivare no.', 'Controllo a occhio del segno.']],
 ['prova', [['Limite in 0 di (∫_{0}^{x} cos(t²) dt)/x?', '1.'], ['Primo termine di ∫_{0}^{x} sen(t²) dt?', 'x³/3.'], ['Limite in 0 di (∫_{0}^{x²} e^{t} dt)/x²?', '1.']]]
] },

'l17b-2': { domanda: 'Che succede se gli estremi scappano tutti e due nello stesso posto?', pezzi: [
 ['p', 'Dipende dall’area totale. Se è <b>finita</b>, lontano non c’è più quasi niente da prendere: il pezzo fra i due estremi va a 0. Se è infinita, può succedere di tutto.'],
 ['f', '∫^{+∞} h converge,  a(x) → +∞,  b(x) → +∞   ⇒   ∫_{a(x)}^{b(x)} h(t) dt → 0', [['perché', 'è H(b(x)) − H(a(x)), e H ha limite finito'], ['vale anche', 'se a e b vanno a un punto p dove l’integrale converge']]],
 ['fig', figCoda(), 'Area finita: la coda pesa sempre meno.'],
 ['es', 'converge all’infinito (da lezione)', 'Limite per x → +∞ di ∫_{x}^{x²} e^{−t²} dt.', ['e^{−t²} ≤ e^{−t} per t ≥ 1: converge.', 'x e x² vanno a +∞.'], 'Tende a 0.'],
 ['es', 'converge in zero (da lezione)', 'Limite per x → 0⁺ di ∫_{x}^{x²} 1/(√t + sen t) dt.', ['Vicino a 0 è come 1/√t: converge.', 'x e x² vanno a 0.'], 'Tende a 0.'],
 ['tab', ['se diverge', 'risultato'], [['∫_{x}^{x²} t dt = x⁴/2 − x²/2', '+∞'], ['∫_{x}^{2x} 1/t dt = log 2x − log x', 'log 2, sempre']]],
 ['h', 'Massimo e minimo senza derivare'],
 ['es', 'solo limiti e segni (da lezione)', 'f(x) = ∫_{x}^{x²} e^{−t}/√t dt ha massimo e minimo su ]0, +∞[?', ['Converge sia in 0 sia a +∞: f → 0 ai due estremi.', 'Integranda positiva: f > 0 se x² > x, cioè x > 1; f < 0 se x < 1.', 'Weierstrass generalizzato: tende a 0 ai bordi e prende valori sopra e sotto 0.'], 'Sì, tutti e due.'],
 ['err', 'Applicare la regola quando l’integrale <b>diverge</b>. ∫_{x}^{2x} 1/t dt non tende a 0, anche se 1/t → 0.'],
 ['ricorda', ['Converge → 0.', 'Vale anche in un punto.', 'I due esempi che divergono.', 'Segno: quale estremo è più grande.', 'Max e min con i limiti.']],
 ['prova', [['Limite a +∞ di ∫_{x}^{x³} 1/t² dt?', '0.'], ['Di ∫_{x}^{x²} 1/t dt?', '+∞: vale log x.'], ['Di ∫_{x}^{x+1} e^{−t} dt?', '0.']]]
] },

'l17b-3': { domanda: 'E se la ricorrenza ha un integrale dentro?', pezzi: [
 ['p', 'È una ricorrenza <b>autonoma</b> come le altre: x_{n+1} = f(x_n), dove f è una funzione integrale. Piano con la monotonia, e per confrontare f(x) con x si guarda l’integranda.'],
 ['f', 'x = ∫_{0}^{x} 1 dt', [['trucco', 'anche x è un integrale: confronto le integrande'], ['g(t) ≤ 1', '∫_{0}^{x} g ≤ x, per x ≥ 0'], ['g(t) ≥ 1', '∫_{0}^{x} g ≥ x']]],
 ['fig', figRic(), 'x_{n+1} = ∫_{0}^{x_n} e^{−t²} dt: scaletta in discesa.'],
 ['es', 'scende a zero (da lezione)', 'x_{n+1} = ∫_{0}^{x_n} e^{−t²} dt, x₀ = 4.', ['Recinto: x_n ≥ 0, perché l’integranda è positiva.', 'e^{−t²} < 1 per t > 0: f(x) < x per x > 0. Decresce.', 'l = f(l) solo per l = 0.'], 'x_n → 0.'],
 ['es', 'sale a +∞ (da lezione)', 'x_{n+1} = ∫_{0}^{x_n} e^{t}/√t dt, x₀ = 1.', ['In 0 converge, quindi f è definita e f(0) = 0.', 'e^{t} ≥ 1 + t, quindi e^{t}/√t ≥ 1/√t + √t ≥ 2.', 'f(x) ≥ 2x > x: cresce, e l’unico punto fisso è 0.', 'Ma x_n ≥ 1: il limite non può essere 0.'], 'x_n → +∞.'],
 ['es', 'il dato iniziale decide (da lezione)', 'x_{n+1} = ∫_{x_n}^{3x_n} arctg t dt.', ['x₀ = 1000: arctg t ≥ π/4 per t ≥ 1, e l’intervallo è lungo 2x_n. Quindi x_{n+1} ≥ (π/2)·x_n → +∞.', 'x₀ = 1/1000: arctg t ≤ t, quindi x_{n+1} ≤ (9x_n² − x_n²)/2 = 4x_n².', 'Se x_n ≤ 1/1000, 4x_n² ≤ x_n: decresce. Al limite l ≤ 4l² con 0 ≤ l ≤ 1/1000: l = 0.'], '+∞ nel primo caso, 0 nel secondo.'],
 ['p', 'Due stime tornano sempre: <b>lunghezza per valore</b> (minimo o massimo dell’integranda) e il confronto con una funzione che sai integrare.'],
 ['err', 'Cercare di risolvere l = ∫_{0}^{l} g <b>calcolando</b> l’integrale. Basta sapere che per l > 0 il secondo membro è più piccolo (o più grande) di l.'],
 ['ricorda', ['È x_{n+1} = f(x_n).', 'x come integrale di 1.', 'Lunghezza per valore.', 'arctg t ≤ t.', 'l = f(l) per confronto.']],
 ['prova', [['x_{n+1} = ∫_{0}^{x_n} cos²t dt, x₀ = 1: cresce o decresce?', 'Decresce: cos²t ≤ 1.'], ['E tende a?', '0: è l’unico punto fisso.'], ['x_{n+1} = ∫_{0}^{x_n} (1 + t²) dt, x₀ = 1?', '+∞.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
