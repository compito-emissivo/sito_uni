/* Teoria del Blocco 14 di algebra · settimane 19 e 20 (coniche e quadriche). Fonte: note di D'Adderio 2025/26 p. 119-126; per fuochi, fasci e tangenti le sezioni 9.2.8 e 13.2 del Martelli.
   Scrittura: ~v = freccia sopra, [[1 2; 3 4]] = matrice (vedi materie/algebra/core/pagine.js). Gli esempi "(costruito)" non vengono dalle note. */
(function (g) {
'use strict';
if (!g.TEORIA || !g.PAGALG) return;
var T = g.TEORIA, U = g.PAGALG, s = T.scritta, C = T.C, PI = Math.PI;

function cur(p, f, a, b, c, w) { return T.via(function (t) { var v = f(t); return p.apply(null, v); }, a, b, c, 0, w || 2); }
function figRuota() {
 var r = Math.sqrt(5), A = Math.sqrt(5 / 4), B = Math.sqrt(5 / 36), P = function (X, Y) { return [0.5 + (2 * X + Y) / r, -2 + (X - 2 * Y) / r]; }, ra = function (k) { return function (t) { return P(B * Math.sinh(t), k * A * Math.cosh(t)); }; };
 return U.piano(330, 280, 130, 92, 36, 'L’iperbole dell’esempio con i suoi due assi perpendicolari, che si incontrano nel centro (un mezzo, meno due).', function (p) { return U.li(p.apply(0, P(-3, 0)), p.apply(0, P(3.6, 0)), C.p, 1, 1.4) + U.li(p.apply(0, P(0, -2.3)), p.apply(0, P(0, 2.5)), C.s, 1, 1.4) + cur(p, ra(1), -1.45, 1.35, C.ok) + cur(p, ra(-1), -1.35, 1.45, C.ok) + T.palla(p(0.5, -2)[0], p(0.5, -2)[1], 4, C.d) + U.tx(p(0.5, -2), 12, 18, 'centro', { c: C.d, b: 1 }) + U.tx(p.apply(0, P(3.6, 0)), -4, 20, 'X', { c: C.p, b: 1 }) + U.tx(p.apply(0, P(0, 2.5)), 8, 0, 'Y', { c: C.s, b: 1 }); }, 8);
}
function figFuochi() {
 var pl = function (alt, t, h) { return U.piano(190, 190, 95, 88, 30, alt, function (p) { return h(p) + s(95, 184, t, { a: 'middle', b: 1 }); }, 28); }, pa = function (p, x, y, c) { return T.palla(p(x, y)[0], p(x, y)[1], 4, c); };
 return [pl('Ellisse: da un suo punto partono due segmenti verso i fuochi.', 'somma costante', function (p) { var q = p(2.5 * Math.cos(1), 1.5 * Math.sin(1)); return cur(p, function (t) { return [2.5 * Math.cos(t), 1.5 * Math.sin(t)]; }, 0, 2 * PI, C.ok) + U.li(p(-2, 0), q, C.s, 0, 2) + U.li(p(2, 0), q, C.d, 0, 2) + pa(p, -2, 0, C.p) + pa(p, 2, 0, C.p); }), pl('Iperbole con i due asintoti: da un suo punto partono due segmenti verso i fuochi.', 'differenza costante', function (p) { var q = p(1.2 * Math.cosh(1), 1.2 * Math.sinh(1)), z = function (k) { return cur(p, function (t) { return [k * 1.2 * Math.cosh(t), 1.2 * Math.sinh(t)]; }, -1.45, 1.45, C.ok); }; return U.li(p(-2.4, -2.4), p(2.4, 2.4), C.mu, 1, 1.2) + U.li(p(-2.4, 2.4), p(2.4, -2.4), C.mu, 1, 1.2) + z(1) + z(-1) + U.li(p(-1.7, 0), q, C.s, 0, 2) + U.li(p(1.7, 0), q, C.d, 0, 2) + pa(p, -1.7, 0, C.p) + pa(p, 1.7, 0, C.p); }), pl('Parabola: un suo punto è lontano uguale dal fuoco e dalla retta direttrice.', 'distanze uguali', function (p) { var q = p(1.9, 1.9 * 1.9 / 3.2); return cur(p, function (t) { return [t, t * t / 3.2]; }, -2.7, 2.7, C.ok) + U.li(p(-2.8, -0.8), p(2.8, -0.8), C.p, 0, 2) + U.li(p(0, 0.8), q, C.s, 0, 2) + U.li(q, p(1.9, -0.8), C.d, 0, 2) + pa(p, 0, 0.8, C.p); })];
}
function figFascio() {
 var f = function (p, l, m, c, w) { /* λ y(y − 2) + μ x(x + y − 4) = 0: ogni retta per (0, 0) di angolo t la incontra in un altro punto */ return cur(p, function (t) { var a = Math.cos(t), b = Math.sin(t), k = (2 * l * b + 4 * m * a) / (l * b * b + m * a * a + m * a * b); return [k * a, k * b]; }, 0, PI, c, w); };
 return U.piano(330, 226, 118, 150, 37, 'Quattro punti, le due coppie di rette che li uniscono e due ellissi del fascio che passano per tutti e quattro.', function (p) { var r = function (a, b, c, d, col) { return U.li(p(a, b), p(c, d), col, 1, 1.4); }; return r(-2.6, 2, 5.2, 2, C.s) + r(-2.6, 0, 5.2, 0, C.s) + r(0, -1.7, 0, 3.5, C.d) + r(0.6, 3.4, 5.3, -1.3, C.d) + f(p, 4, 1, C.ok) + f(p, 1.6, 1, C.p) + [[0, 0], [4, 0], [0, 2], [2, 2]].map(function (v) { return T.palla(p(v[0], v[1])[0], p(v[0], v[1])[1], 5, C.tx); }).join(''); }, 8);
}
/* superficie a fil di ferro: sezioni orizzontali e quattro profili; r(z) raggio all'altezza z */
function fil(alt, tit, z, r, col, prof) {
 var k = 0.32, P = function (R, a, h) { return [95 + R * 27 * Math.cos(a), 88 - h * 27 + R * 27 * k * Math.sin(a)]; };
 return T.svg(190, 196, alt, z.map(function (h) { return r(h) < 0.02 ? '' : T.via(function (a) { return P(r(h), a, h); }, 0, 2 * PI, col, 0, 1.4); }).join('') + prof.map(function (q) { return [0, PI / 3, 2 * PI / 3, PI, 4 * PI / 3, 5 * PI / 3].map(function (a) { return T.via(function (t) { var v = q[2] ? q[2](t) : [r(t), t]; return P(v[0], a, v[1]); }, q[0], q[1], col, 0, 1.4); }).join(''); }).join('') + s(95, 188, tit, { a: 'middle', b: 1 }));
}
function figQuad() {
 var R = Math.sqrt, el = function (h) { return 1.9 * R(Math.max(0, 1 - h * h / 6.25)); }, ip = function (h) { return 0.8 * R(1 + h * h / 1.6); }, id = function (h) { return 0.85 * R(Math.max(0, h * h - 1)); }, co = function (h) { return 0.75 * Math.abs(h); };
 return [fil('Ellissoide: superficie chiusa, come un uovo.', 'ellissoide', [-1.7, -0.9, 0, 0.9, 1.7], el, C.ok, [[0, PI, function (t) { return [1.9 * Math.sin(t), 2.5 * Math.cos(t)]; }]]), fil('Iperboloide a una falda: superficie tutta d’un pezzo, stretta al centro.', 'una falda', [-2.3, -1.2, 0, 1.2, 2.3], ip, C.p, [[-2.3, 2.3]]), fil('Iperboloide a due falde: due coppe separate, una sopra e una sotto.', 'due falde', [-2.4, -1.7, 1.7, 2.4], id, C.s, [[0, 1.52, function (t) { return [0.85 * Math.sinh(t), Math.cosh(t)]; }], [0, 1.52, function (t) { return [0.85 * Math.sinh(t), -Math.cosh(t)]; }]]), fil('Cono: due falde che si toccano nel vertice.', 'cono', [-2.4, -1.4, 1.4, 2.4], co, C.d, [[-2.4, 2.4]])];
}
function figPara() {
 var P = function (x, y, z) { return [95 + 25 * (y - 0.6 * x), 90 - 22 * (z - 0.42 * x)]; }, c = function (f, a, b, col) { return T.via(function (t) { var v = f(t); return P(v[0], v[1], v[2]); }, a, b, col, 0, 1.4); }, i, o = '';
 for (i = -4; i <= 4; i++) (function (k) { o += c(function (t) { return [k, t, (t * t - k * k) / 1.6]; }, -2, 2, C.p) + c(function (t) { return [t, k, (k * k - t * t) / 1.6]; }, -2, 2, C.s); })(i / 2);
 return [fil('Paraboloide ellittico: una coppa.', 'ellittico: coppa', [-1, 0, 1.2, 2.3].map(function (x) { return x - 0; }), function (h) { return 1.05 * Math.sqrt(Math.max(0, h + 1.9)); }, C.ok, [[0, 2.05, function (t) { return [1.05 * t, t * t - 1.9]; }]]), T.svg(190, 196, 'Paraboloide iperbolico: una sella.', o + s(95, 188, 'iperbolico: sella', { a: 'middle', b: 1 }))];
}
function figCentro() {
 var f = function (a, b) { return function (t) { return [2 + a * Math.cos(t), 1.6 + b * Math.sin(t)]; }; }, v = [2, 1.6], w = [1.15, 0.72];
 return U.piano(330, 230, 60, 190, 52, 'Un’ellisse con il centro v: i punti v più x e v meno x stanno da parti opposte e sono entrambi sulla curva.', function (p) { var a = [v[0] + w[0], v[1] + w[1]], b = [v[0] - w[0], v[1] - w[1]], q = function (z, c) { return T.palla(p(z[0], z[1])[0], p(z[0], z[1])[1], 5, c); }; return cur(p, f(1.95, 0.72 / Math.sqrt(1 - Math.pow(1.15 / 1.95, 2))), 0, 2 * PI, C.ok) + U.fr(p.apply(0, v), p.apply(0, a), C.s) + U.fr(p.apply(0, v), p.apply(0, b), C.p) + q(v, C.d) + q(a, C.s) + q(b, C.p) + U.tx(p.apply(0, v), 6, 20, 'v', { c: C.d, b: 1 }) + U.tx(p.apply(0, a), 4, -12, 'v + x', { c: C.s, b: 1 }) + U.tx(p.apply(0, b), -8, 24, 'v − x', { a: 'end', c: C.p, b: 1 }); }, 8);
}

SITO.teoria('algebra2', 'b14', U.V({
'd19': { filo: 'Fino a qui le equazioni erano di primo grado e i luoghi erano rette e piani. Ora entra il secondo grado. Sembra un mondo nuovo e invece hai già lo strumento che lo mette in ordine: il teorema spettrale. Ruoti, trasli, e di tutte le equazioni possibili restano pochissime figure.' },

'd19-1': { domanda: 'Quante curve diverse può nascondere un’equazione di secondo grado in x e y?', pezzi: [
 ['p', 'Immagina di fotografare un’ellisse con il telefono storto e fuori centro. La foto sembra complicata, ma la curva è sempre lei: raddrizzi l’immagine, la centri, e la riconosci. Con le equazioni si fa lo stesso. Il termine xy dice che la foto è storta. I termini x e y dicono che non è centrata.'],
 ['f', 'f(x) = x<sup>T</sup>qx + p<sup>T</sup>x + c = 0', [['q', 'matrice <b>simmetrica</b> non nulla: la parte di secondo grado'], ['p', 'colonna dei coefficienti di x e y'], ['c', 'termine noto'], ['conica', 'l’insieme delle soluzioni in R²']]],
 ['h', 'Primo: raddrizzare'],
 ['p', 'Per il teorema spettrale c’è una base ortonormale di autovettori di q. Li metti in colonna in una matrice ortogonale a e poni x = ax′. Il termine misto sparisce e restano gli autovalori.'],
 ['f', 'q′ = a<sup>T</sup>qa = diag(λ₁, λ₂)<br>p′ = a<sup>T</sup>p', [['a', 'ortogonale: non deforma niente'], ['p′', 'prodotti scalari di p con i due versori'], ['c', 'resta uguale']]],
 ['h', 'Secondo: centrare'],
 ['p', 'Completi i quadrati. Per ogni λ<sub>i</sub> diverso da zero, sposti la coordinata e il termine di primo grado in quella variabile scompare. Se invece un autovalore è zero non c’è nessun quadrato da completare: il termine lineare, se c’è, resta. È così che nasce la parabola.'],
 ['f', 'λx² + px = λ(x + ' + T.fr('p', '2λ') + ')² − ' + T.fr('p²', '4λ'), [['ipotesi', 'λ diverso da zero'], ['ultimo pezzo', 'va sommato al termine noto: è l’errore più comune']]],
 ['es', 'dall’equazione alla forma canonica (note, p. 121)', '7x² + 8xy + y² + 9x − 1 = 0.', [
  ['q = [[7 4; 4 1]]', 'metà di 8 fuori dalla diagonale'],
  ['λ² − 8λ − 9 = 0', 'traccia 8, determinante 7 − 16 = −9'],
  ['λ = 9: (2, 1)', 'e λ = −1: (1, −2), perpendicolari'],
  ['p′ = (18/√5, 9/√5)', 'p = (9, 0) per i due versori'],
  ['9X² + (18/√5)X = 9(X + 1/√5)² − 9/5', 'primo quadrato'],
  ['−Y² + (9/√5)Y = −(Y − 9/(2√5))² + 81/20', 'secondo quadrato'],
  ['−9/5 + 81/20 − 1 = 5/4', 'costante totale']],
  '9X² − Y² = −5/4, con X e Y già spostate: è un’iperbole.'],
 ['fig', figRuota(), 'La curva dell’esempio. Le rette tratteggiate sono i nuovi assi: hanno le direzioni degli autovettori.'],
 ['h', 'Terzo: riconoscere'],
 ['p', 'Il determinante di q è il prodotto degli autovalori e non cambia con la rotazione. Quindi la famiglia la leggi subito dall’equazione di partenza. Il caso preciso lo decide la costante finale.'],
 ['tab', ['det(q)', 'Caso normale', 'Casi degeneri'], [['> 0', 'ellisse', 'un punto, insieme vuoto'], ['< 0', 'iperbole', 'due rette incidenti'], ['= 0', 'parabola', 'due rette parallele, una retta doppia, insieme vuoto']]],
 ['p', 'Per il caso det(q) = 0 guarda il termine lineare che resta. Se c’è, hai una parabola X² = DY. Se non c’è, hai X² = E: due rette, una o nessuna secondo il segno di E.'],
 ['idea', 'Prima di fare conti prova a fattorizzare. Se il primo membro è un prodotto di due fattori di primo grado, la conica è una coppia di rette e hai già finito.'],
 ['err', 'Usare autovettori non normalizzati nella sostituzione. La trasformazione non è più un’isometria: il tipo di curva viene giusto, ma le lunghezze dei semiassi no. Prima di scrivere p′ dividi per le norme.'],
 ['ricorda', ['Ruoto con gli autovettori, poi completo i quadrati.', 'det(q) > 0: tipo ellisse.', 'det(q) < 0: tipo iperbole.', 'det(q) = 0: tipo parabola.', 'La costante finale decide il caso degenere.']],
 ['prova', [['Una conica ha det(q) < 0. Può essere vuota?', 'No: 9X² − Y² = E ha soluzioni per ogni E.'], ['Se moltiplichi l’equazione per −1, det(q) cambia?', 'No, in dimensione 2: cambiano segno entrambi gli autovalori e il prodotto resta uguale.'], ['Quando un’ellisse è una circonferenza?', 'Quando i due autovalori sono uguali, cioè q è un multiplo di I.']]]
] },

'd19-2': { domanda: 'Che cosa hanno in comune un’ellisse, un’iperbole e una parabola?', pezzi: [
 ['p', 'Pianta due chiodi, lega ai chiodi le estremità di uno spago e tendilo con la matita. Quella che disegni è un’ellisse: in ogni momento la somma delle distanze dai chiodi è la lunghezza dello spago. Tutte e tre le curve nascono così, da una regola sulle distanze. Le equazioni vengono dopo.'],
 ['fig', figFuochi(), 'I punti pieni sono i fuochi. Nella parabola una delle due distanze si misura dalla retta direttrice.'],
 ['tab', ['Curva', 'Regola', 'Equazione'], [['ellisse', 'somma = 2a', 'x²/a² + y²/b² = 1'], ['iperbole', '|differenza| = 2a', 'x²/a² − y²/b² = 1'], ['parabola', 'dal fuoco = dalla direttrice', 'y = x²/(4a)']]],
 ['p', 'Nei primi due casi i fuochi sono (c, 0) e (−c, 0), nel terzo il fuoco è (0, a) e la direttrice è y = −a. Il legame fra a, b e c cambia da una curva all’altra, ed è facile confonderlo.'],
 ['f', 'ellisse: c² = a² − b²<br>iperbole: c² = a² + b²', [['a', 'semiasse sulla retta dei fuochi'], ['c', 'metà della distanza fra i fuochi'], ['ellisse', 'a > c: lo spago è più lungo della distanza fra i chiodi'], ['iperbole', 'c > a: i fuochi stanno oltre i vertici']]],
 ['p', 'Per ricordarlo guarda l’ellisse nel punto più alto (0, b). Le due distanze lì sono uguali e la somma è 2a, quindi ognuna è a. Il triangolo con cateti b e c ha ipotenusa a: Pitagora fa il resto.'],
 ['es', 'i fuochi di un’ellisse (costruito)', 'x²/100 + y²/36 = 1.', [
  ['a = 10, b = 6', 'radici dei denominatori'],
  ['c² = 100 − 36 = 64', 'c = 8'],
  ['fuochi (8, 0) e (−8, 0)', 'sull’asse più lungo'],
  ['da (10, 0): 2 + 18 = 20', 'somma delle distanze'],
  ['da (0, 6): 10 + 10 = 20', 'stessa somma, cioè 2a']],
  'Il controllo in due punti facili conferma i fuochi.'],
 ['h', 'Gli asintoti'],
 ['p', 'Lontano dal centro l’1 dell’iperbole non conta quasi più: x²/a² e y²/b² diventano grandi e quasi uguali. Al posto dell’1 metti 0 e ottieni le due rette a cui la curva si avvicina.'],
 ['f', 'y = ± ' + T.fr('b', 'a') + ' x', [['vale per', 'x²/a² − y²/b² = 1'], ['regola generale', 'nella forma canonica sostituisci la costante con 0'], ['parabola', 'non ha asintoti']]],
 ['es', 'un’iperbole (costruito)', 'x²/16 − y²/9 = 1.', [
  ['c² = 16 + 9 = 25', 'c = 5'],
  ['vertici (4, 0) e (−4, 0)', 'y = 0'],
  ['da (4, 0): 9 − 1 = 8', 'differenza delle distanze: 2a'],
  ['y² = 9x²/16', 'metto 0 al posto di 1']],
  'Fuochi (5, 0) e (−5, 0), asintoti y = 3x/4 e y = −3x/4.'],
 ['h', 'Percorrere la curva'],
 ['p', 'Per descrivere i punti con un solo numero si usano i parametri. Per l’iperbole servono seno e coseno iperbolici, che soddisfano cosh²t − sinh²t = 1, proprio come cos² + sin² = 1 serve all’ellisse.'],
 ['tab', ['Curva', 'Punto generico'], [['ellisse', '(a cos t, b sin t)'], ['iperbole', '(± a cosh t, b sinh t)'], ['parabola', '(t, t²/(4a))']]],
 ['p', 'Attenzione: nell’ellisse t <b>non</b> è l’angolo che il punto forma con l’asse x, tranne quando a = b. È l’angolo sulla circonferenza che poi hai schiacciato.'],
 ['int', 'Le tre curve sono parenti anche in un altro modo. Fissi un fuoco e una retta, e chiedi che il rapporto fra le due distanze sia un numero e, l’<b>eccentricità</b>. Con e < 1 hai un’ellisse, con e = 1 una parabola, con e > 1 un’iperbole. Per ellisse e iperbole vale e = c/a. È nel Martelli, sezione 13.2.5.'],
 ['err', 'Cercare i fuochi dell’ellisse sempre sull’asse x. Stanno sull’asse <b>più lungo</b>: se il denominatore maggiore è sotto y², i fuochi sono (0, c) e (0, −c), e in c² = a² − b² il numero grande va per primo.'],
 ['ricorda', ['Ellisse: somma 2a, c² = a² − b².', 'Iperbole: differenza 2a, c² = a² + b².', 'Parabola: y = x²/(4a), fuoco (0, a).', 'Asintoti: costante uguale a 0.', 'Ellisse: (a cos t, b sin t).']],
 ['prova', [['Che cosa diventa l’ellisse se i due fuochi coincidono?', 'Una circonferenza: c = 0, quindi a = b.'], ['Perché serve 2a > 2c nell’ellisse?', 'Per la disuguaglianza triangolare la somma è almeno la distanza fra i fuochi. Con l’uguale resta solo il segmento.'], ['La parabola y = x²/(4a) ha un centro di simmetria?', 'No. Ha solo un asse, l’asse y.']]]
] },

'd19-3': { domanda: 'Come trovi la conica che passa per dei punti, o la retta che la sfiora?', pezzi: [
 ['p', 'Per due punti passa una retta. Per una conica quanti punti servono? L’equazione ha sei coefficienti, ma moltiplicarli tutti per lo stesso numero non cambia la curva: restano cinque scelte. Cinque punti, quindi. Il sistema 5 × 6 però è lungo, e c’è un modo molto più furbo.'],
 ['h', 'Il fascio'],
 ['p', 'Prendi due coniche che passano per gli stessi quattro punti e mescola le loro equazioni. Dove si annullano tutte e due, si annulla anche il miscuglio: i quattro punti restano dentro sempre.'],
 ['f', 'λf(x, y) + μg(x, y) = 0', [['f, g', 'due coniche diverse che contengono i punti'], ['λ, μ', 'non entrambi zero; conta solo il loro rapporto'], ['quinta condizione', 'ti dà il rapporto λ : μ']]],
 ['p', 'E le due coniche di partenza? Le più comode sono quelle degeneri: coppie di rette. Dividi i quattro punti in due coppie, moltiplica le equazioni delle due rette, poi rifallo con un’altra divisione.'],
 ['es', 'la conica per cinque punti (costruito)', 'A(0, 0), B(4, 0), C(0, 2), D(2, 2), E(−1, 1).', [
  ['y(y − 2) = 0', 'retta AB per retta CD'],
  ['x(x + y − 4) = 0', 'retta AC per retta BD'],
  ['λy(y − 2) + μx(x + y − 4) = 0', 'il fascio'],
  ['−λ + 4μ = 0', 'passaggio per E'],
  ['λ = 4, μ = 1', 'scelgo i numeri più semplici']],
  'x² + xy + 4y² − 4x − 8y = 0. Poiché det(q) = 4 − 1/4 > 0 è un’ellisse.'],
 ['fig', figFascio(), 'Rette tratteggiate: le due coppie. Curve: due ellissi dello stesso fascio, una delle quali è quella dell’esempio.'],
 ['idea', 'La quinta condizione può essere qualunque cosa: un punto, un centro assegnato, la richiesta «è una parabola», cioè det(q) = 0. Il fascio resta lo stesso, cambia solo l’equazione che imponi alla fine.'],
 ['h', 'Fascio con una tangente assegnata'],
 ['p', 'Vuoi una conica tangente a una retta r in P₁ e passante per P₂ e P₃. Pensa alla tangenza come a due punti finiti uno sull’altro in P₁. Le due coppie di rette diventano:'],
 ['ul', ['retta P₁P₂ insieme alla retta P₁P₃;', 'retta r insieme alla retta P₂P₃.']],
 ['p', 'Con un quarto punto fissi λ e μ. Il motivo per cui funziona è nelle domande aperte del blocco.'],
 ['h', 'La tangente in un punto della conica'],
 ['p', 'Se il punto P = (x₀, y₀) sta sulla conica, la tangente si scrive a vista: si <b>sdoppia</b> ogni termine, metà con la x e metà con x₀.'],
 ['tab', ['Al posto di', 'scrivi'], [['x²', 'x₀x'], ['xy', '(x₀y + y₀x)/2'], ['x', '(x₀ + x)/2'], ['termine noto', 'resta uguale']]],
 ['es', 'tangente in B (costruito)', 'La conica x² + xy + 4y² − 4x − 8y = 0 in B(4, 0).', [
  ['x² → 4x', 'x₀ = 4'],
  ['xy → 4y/2 = 2y', 'y₀ = 0'],
  ['4y² → 0', 'contiene y₀'],
  ['−4x → −2(4 + x)', 'a metà'],
  ['−8y → −4y', 'a metà'],
  ['2x − 2y − 8 = 0', 'somma']],
  'x − y = 4. B ci sta: 4 − 0 = 4.'],
 ['h', 'Le tangenti da un punto esterno'],
 ['p', 'Qui la tangente non la conosci, ma sai che passa per P. Scrivi la retta generica per P, sostituisci nella conica e imponi che le due intersezioni coincidano.'],
 ['es', 'due tangenti (costruito)', 'x² + 3y² = 12 da P(0, 4).', [
  ['y = mx + 4', 'rette per P non verticali'],
  ['(1 + 3m²)x² + 24mx + 36 = 0', 'sostituisco: 48 − 12 = 36'],
  ['(12m)² − 36(1 + 3m²) = 0', 'discriminante diviso 4'],
  ['36m² − 36 = 0', '144 − 108 = 36'],
  ['m = 1 e m = −1', 'due tangenti']],
  'y = x + 4 e y = −x + 4. La retta verticale x = 0 taglia la curva in due punti: non è tangente.'],
 ['slide', 'Nel Martelli (13.2.13) si legge che, se la conica non è degenere, una retta è tangente quando la incontra in <b>un solo punto</b>. Per l’ellisse va bene. Per l’iperbole no: una parallela a un asintoto la incontra in un punto solo, ma la attraversa. Lo stesso per una parallela all’asse della parabola. La condizione giusta è <b>intersezione doppia</b>: equazione davvero di secondo grado, con discriminante nullo.'],
 ['err', 'Dimenticare la retta verticale. La scrittura y = mx + k non la contiene: controllala sempre a parte. E se il coefficiente di x² si annulla per qualche m, quel valore non dà una tangente anche se la soluzione è una sola.'],
 ['ricorda', ['Cinque condizioni per una conica.', 'Fascio: λf + μg = 0.', 'Partenza comoda: due coppie di rette.', 'Punto sulla conica: sdoppiamento.', 'Punto esterno: discriminante nullo, più la verticale.']],
 ['prova', [['Due coniche diverse per gli stessi quattro punti: quante ne passano in tutto?', 'Infinite: tutto il fascio.'], ['Quante tangenti a un’ellisse passano per un punto interno?', 'Nessuna: ogni retta per quel punto la taglia in due punti.'], ['Perché conta solo il rapporto fra λ e μ?', 'Moltiplicare tutta l’equazione per un numero non nullo non cambia le soluzioni.']]]
] },

'd20': { filo: 'Stesso metodo, una dimensione in più. Le figure diventano superfici: uova, coppe, selle, torri di raffreddamento. Non serve impararle a memoria: bastano i segni degli autovalori e uno sguardo alle sezioni. Alla fine impari a trovare il centro senza fare nessuna rotazione.' },

'd20-1': { domanda: 'Come riconosci una superficie di secondo grado guardando solo dei segni?', pezzi: [
 ['p', 'Una TAC non fotografa il corpo intero: fa tante fette e poi le mette insieme. Con le superfici fai lo stesso. Fissi z, guardi che curva resta, poi cambi z e vedi come la curva si trasforma. Se le fette sono ellissi che nascono, crescono e muoiono, hai un uovo.'],
 ['f', 'x<sup>T</sup>qx + p<sup>T</sup>x + c = 0', [['q', 'simmetrica 3 × 3, non nulla'], ['quadrica', 'l’insieme delle soluzioni in R³ (in generale in R<sup>n</sup>)'], ['metodo', 'identico alle coniche: rotazione, poi traslazione']]],
 ['p', 'Dopo la rotazione e la traslazione ogni variabile compare in un solo modo: al quadrato, oppure al primo grado, oppure per niente. Contano i segni degli autovalori. Se servono, cambia segno a tutta l’equazione: +, −, − diventa −, +, +.'],
 ['h', 'Tre autovalori non nulli'],
 ['tab', ['Segni', 'Uguale a', 'Superficie'], [['+ + +', '1', 'ellissoide'], ['+ + +', '0 oppure −1', 'un punto, insieme vuoto'], ['+ + −', '1', 'iperboloide a una falda'], ['+ + −', '−1', 'iperboloide a due falde'], ['+ + −', '0', 'cono']]],
 ['fig', figQuad(), 'Le quattro superfici con tre autovalori non nulli. Il cono è il confine fra i due iperboloidi.'],
 ['p', 'Una falda o due? Prendi x² + y² − z² = 1 e affetta: x² + y² = 1 + z² ha soluzioni per ogni z, quindi la superficie è continua. Con −1 al secondo membro ottieni x² + y² = z² − 1: fra z = −1 e z = 1 non c’è niente, e i pezzi sono due.'],
 ['h', 'Un autovalore nullo'],
 ['p', 'La variabile senza quadrato può ancora comparire al primo grado. In quel caso è un <b>paraboloide</b>. Se non compare affatto è libera: la superficie è un <b>cilindro</b>, cioè una conica trascinata lungo una retta.'],
 ['tab', ['Segni', 'Con termine lineare', 'Senza'], [['+ + 0', 'paraboloide ellittico', 'cilindro ellittico, una retta, vuoto'], ['+ − 0', 'paraboloide iperbolico', 'cilindro iperbolico, due piani incidenti'], ['+ 0 0', 'cilindro parabolico', 'due piani paralleli, un piano doppio, vuoto']]],
 ['fig', figPara(), 'I due paraboloidi. Nella sella le sezioni in un verso sono parabole che salgono, nell’altro parabole che scendono.'],
 ['es', 'completare i quadrati (costruito)', 'x² + 2y² − z² + 4x − 4y = 0.', [
  ['x² + 4x = (x + 2)² − 4', 'nessun termine misto: niente rotazione'],
  ['2y² − 4y = 2(y − 1)² − 2', 'raccolgo prima il 2'],
  ['X² + 2Y² − Z² = 6', '4 + 2 = 6 al secondo membro'],
  ['+ + − e costante positiva', 'leggo la tabella']],
  'Iperboloide a una falda con centro (−2, 1, 0).'],
 ['es', 'con un autovalore nullo (note, p. 125)', 'x² − 2xy − 2xz + 2x − 4y + 4 = 0.', [
  ['q = [[1 −1 −1; −1 0 0; −1 0 0]]', 'metà dei termini misti'],
  ['λ = 2: (−2, 1, 1)', 'norma √6'],
  ['λ = −1: (1, 1, 1)', 'norma √3'],
  ['λ = 0: (0, 1, −1)', 'norma √2'],
  ['p′ = (−8/√6, −2/√3, −2√2)', 'p = (2, −4, 0) per i tre versori'],
  ['la terza non è zero', 'resta un termine lineare lungo l’autovalore nullo']],
  'Traslando: 2X² − Y² = 2√2 Z. È un paraboloide iperbolico.'],
 ['idea', 'Per sapere solo il <b>tipo</b> non servono gli autovalori esatti: ti basta la segnatura, che trovi con l’algoritmo su righe e colonne del blocco sulle forme quadratiche. Gli autovalori servono se vuoi anche le misure.'],
 ['slide', 'A p. 124 delle note il caso con un autovalore nullo è introdotto con «Per λ₂ = 0»: dal seguito si capisce che l’autovalore nullo è λ₃.'],
 ['err', 'Guardare i segni prima di sistemare la costante. x² + y² − z² = −3 sembra «+ + −, quindi una falda», ma la costante è negativa: le falde sono due. Porta sempre il secondo membro a 1 oppure guarda quanti segni + restano: due per una falda, uno per due falde.'],
 ['ricorda', ['Tutti +, uguale 1: ellissoide.', 'Due + e un −, uguale 1: una falda.', 'Un + e due −, uguale 1: due falde.', 'Autovalore 0 e termine lineare: paraboloide.', 'Variabile che manca: cilindro.']],
 ['prova', [['Che figura è x² + y² = 1 nello spazio?', 'Un cilindro: z è libera.'], ['Come passi da un iperboloide a una falda a uno a due?', 'La costante passa da positiva a negativa. A zero, nel mezzo, c’è il cono.'], ['Una quadrica può essere una sola retta?', 'Sì: x² + y² = 0 nello spazio è l’asse z.']]]
] },

'd20-2': { domanda: 'Come trovi il centro senza passare dalla forma canonica?', pezzi: [
 ['p', 'Il centro è il punto da cui la figura appare uguale in due direzioni opposte: se cammini di x e trovi la superficie, camminando di −x la trovi di nuovo. Vista da lì l’equazione non può avere termini di primo grado, perché quelli cambiano segno quando cambi x in −x. Questa è già la formula.'],
 ['fig', figCentro(), 'v è un centro: a ogni punto v + x della curva corrisponde v − x.'],
 ['p', 'Sposta l’origine in un punto v qualsiasi, cioè metti v + x al posto di x. I termini si raggruppano così:'],
 ['f', 'f(v + x) = x<sup>T</sup>qx + (2qv + p)<sup>T</sup>x + f(v)', [['x<sup>T</sup>qx', 'la parte di secondo grado non cambia'], ['2qv + p', 'il nuovo termine lineare'], ['f(v)', 'la nuova costante: il valore di f in v']]],
 ['f', 'qv + ½p = 0', [['se vale', 'v è un <b>centro di simmetria</b>'], ['equivale a', '2qv = −p'], ['in pratica', 'derivi f rispetto a ogni variabile e uguagli a zero']]],
 ['p', 'Le note dimostrano questa direzione: se l’equazione vale, v è un centro. Il contrario in generale è falso per un motivo banale: se la quadrica è l’insieme vuoto, ogni punto è un centro.'],
 ['es', 'centro e costante (costruito)', 'x² + 2xy + 3y² − 2x + 2y − 1 = 0.', [
  ['q = [[1 1; 1 3]], p = (−2, 2)', 'leggo i coefficienti'],
  ['x + y − 1 = 0', 'prima riga di qv + p/2'],
  ['x + 3y + 1 = 0', 'seconda riga'],
  ['v = (2, −1)', 'sottraendo: 2y = −2'],
  ['f(v) = 4 − 4 + 3 − 4 − 2 − 1 = −4', 'nuova costante']],
  'Con l’origine in v: x² + 2xy + 3y² = 4. Il determinante di q è 2, la traccia 4: è un’ellisse.'],
 ['idea', 'Quando il centro esiste, conviene partire da lui: niente p′, niente quadrati da completare. Autovalori di q a primo membro, −f(v) al secondo, e la forma canonica è scritta. Per la costante c’è anche una scorciatoia: f(v) = c + ½p<sup>T</sup>v.'],
 ['h', 'Uno, nessuno, infiniti'],
 ['p', 'È un sistema lineare con matrice q, quindi decide Rouché-Capelli.'],
 ['tab', ['Sistema', 'Centri', 'Esempi'], [['det(q) diverso da 0', 'uno solo', 'ellisse, iperbole, ellissoide, iperboloidi, cono'], ['det(q) = 0, incompatibile', 'nessuno', 'parabola, paraboloidi, cilindro parabolico'], ['det(q) = 0, compatibile', 'infiniti', 'cilindri ellittici e iperbolici, rette o piani paralleli']]],
 ['p', 'Nel secondo caso il termine lineare che non riesci a eliminare è proprio quello che curva la parabola. Nel terzo caso la figura è uguale a sé stessa lungo una direzione: se v è un centro, lo è anche ogni punto spostato lungo il ker di q.'],
 ['h', 'Gli assi di una conica'],
 ['p', 'Un asse è una retta che fa da specchio. Per ellissi e iperboli gli specchi passano per il centro e hanno le direzioni degli autovettori: nel riferimento canonico cambiare X in −X non cambia X².'],
 ['es', 'gli assi dell’iperbole delle note (costruito sull’es. di p. 121)', '7x² + 8xy + y² + 9x − 1 = 0.', [
  ['7x + 4y + 9/2 = 0', 'prima riga'],
  ['4x + y = 0', 'seconda riga: y = −4x'],
  ['−9x + 9/2 = 0', 'sostituisco'],
  ['v = (1/2, −2)', 'il centro'],
  ['f(v) = −1 + 9/4 = 5/4', 'c + ½p per v'],
  ['x − 2y = 9/2', 'per v, direzione (2, 1)'],
  ['2x + y = −1', 'per v, direzione (1, −2)']],
  'Gli assi sono x − 2y = 9/2 e 2x + y = −1. La costante 5/4 è quella trovata con i quadrati: due strade, stesso numero.'],
 ['p', 'La parabola ha un solo asse, parallelo all’autovettore di 0. La circonferenza ha come asse ogni retta per il centro, perché ogni direzione è un autovettore. In R³ allo stesso modo trovi i <b>piani</b> di simmetria: passano per il centro e sono perpendicolari agli autovettori.'],
 ['h', 'Quanto è lungo un semiasse'],
 ['f', 'semiasse = √(k/λ)', [['forma', 'λ₁X² + λ₂Y² = k, dove k = −f(v)'], ['ipotesi', 'k/λ positivo'], ['attenzione', 'autovalore <b>piccolo</b>, semiasse <b>lungo</b>']]],
 ['err', 'Risolvere qv + p = 0 invece di qv + ½p = 0. Il centro viene al doppio della distanza dall’origine. Controllo rapido: sostituisci il centro nelle derivate di f, devono fare zero.'],
 ['ricorda', ['Centro: qv + ½p = 0.', 'Nuova costante: f(v).', 'det(q) diverso da 0: un centro solo.', 'Parabola e paraboloidi: nessun centro.', 'Assi: per il centro, lungo gli autovettori.']],
 ['prova', [['Il centro di un’ellisse sta sull’ellisse?', 'No. Lì f(v) non è zero.'], ['E il centro di un cono?', 'Sì, è il vertice: f(v) = 0.'], ['Se p = 0, dov’è un centro?', 'Nell’origine: l’equazione è già senza termini lineari.']]]
] }
}));
})(typeof window !== 'undefined' ? window : globalThis);
