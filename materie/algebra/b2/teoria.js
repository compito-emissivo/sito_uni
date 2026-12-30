/* Teoria del Blocco 2 di algebra · settimana 2 (equazioni in C, interi, polinomi). Fonti: note di D'Adderio p. 10-15, appunti di Edoardo p. 17-24.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle note né dalle schede. Ricalcoli in tests/teoria_algebra_b2_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla;

function piano(w, h, ox, oy, u, alt, d) { return T.svg(w, h, alt, F(8, oy, w - 6, oy, C.mu) + F(ox, h - 8, ox, 8, C.mu) + s(w - 8, oy + 17, 'Re', { a: 'end', c: C.mu, g: 13 }) + s(ox + 7, 18, 'Im', { c: C.mu, g: 13 }) + d(function (a, b) { return [ox + a * u, oy - b * u]; })); }
function quad(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '" fill-opacity="0.14" stroke="' + c + '" stroke-width="1.6"/>'; }
function figEq() {
 return piano(330, 220, 60, 140, 44, 'Le due soluzioni 1 più 2i e 3 meno i stanno da parti opposte rispetto al punto medio 2 più mezzo i.', function (p) { var a = p(1, 2), b = p(3, -1), m = p(2, 0.5); return F(m[0], m[1], a[0], a[1], C.p) + F(m[0], m[1], b[0], b[1], C.p) + P(a[0], a[1], 5, C.s) + P(b[0], b[1], 5, C.s) + P(m[0], m[1], 5, C.ok) + s(a[0] + 10, a[1] + 2, '1 + 2i', { b: 1, c: C.s }) + s(b[0] + 10, b[1] + 8, '3 − i', { b: 1, c: C.s }) + s(m[0] + 12, m[1] - 2, '−b/(2a)', { c: C.ok, b: 1 }) + s(212, 58, 'le frecce', {}) + s(212, 76, 'sono ± δ/(2a)', {}); });
}
function figMattonelle() {
 var k = 0.7, o = [14, 14], q = function (x, y, l, c) { return quad(o[0] + x * k, o[1] + y * k, l * k, l * k, c); };
 return T.svg(330, 214, 'Rettangolo 391 per 221 riempito di quadrati: uno di lato 221, uno di lato 170, tre di lato 51, tre di lato 17.', q(0, 0, 221, C.p) + q(221, 0, 170, C.s) + [0, 1, 2].map(function (i) { return q(221 + 51 * i, 170, 51, C.ok) + q(374, 170 + 17 * i, 17, C.d); }).join('') + s(92, 96, '221', { a: 'middle', b: 1 }) + s(228, 78, '170', { a: 'middle', b: 1 }) + s(187, 156, '51', { a: 'middle' }) + s(222, 156, '51', { a: 'middle' }) + s(258, 156, '51', { a: 'middle' }) + s(14, 194, 'base 391, altezza 221', {}) + s(316, 194, '17: ultimo', { a: 'end', c: C.d, b: 1 }));
}
function figColonna() {
 var X = [70, 124, 176, 226], r = function (y, v, c) { return v.map(function (t, i) { return t ? s(X[i], y, t, { a: 'end', c: c || C.tx, b: 0 }) : ''; }).join(''); };
 return T.svg(330, 214, 'Divisione in colonna di 3x³ − 5x² + 2x + 4 per x² − 2x + 3: due sottrazioni e resto −5x + 1.', r(28, ['3x³', '−5x²', '+2x', '+4'], C.p) + r(52, ['−3x³', '+6x²', '−9x', '']) + L(20, 60, 230, 60, C.mu) + r(80, ['', 'x²', '−7x', '+4'], C.p) + r(104, ['', '−x²', '+2x', '−3']) + L(74, 112, 230, 112, C.mu) + r(134, ['', '', '−5x', '+1'], C.ok) + L(240, 12, 240, 112, C.mu) + s(248, 28, '3x', { c: C.s, b: 1 }) + s(248, 80, '+ 1', { c: C.s, b: 1 }) + s(20, 162, 'quoziente 3x + 1', { c: C.s, b: 1 }) + s(20, 184, 'resto −5x + 1: grado minore di 2, stop', { c: C.ok, b: 1 }) + s(20, 205, 'le righe bianche sono già cambiate di segno', { g: 13 }));
}
function figFattori() {
 var el = function (x, c) { return '<ellipse cx="' + x + '" cy="100" rx="96" ry="58" fill="' + c + '" fill-opacity="0.12" stroke="' + c + '" stroke-width="2"/>'; };
 return T.svg(330, 200, 'Due insiemi di fattori: f contiene x + 1, x + 3 e x − 2; g contiene x − 2 e x + 5; in comune x − 2.', el(112, C.p) + el(218, C.s) + s(60, 32, 'f', { b: 1, c: C.p }) + s(262, 32, 'g', { b: 1, c: C.s }) + s(72, 92, 'x + 1', { a: 'middle' }) + s(72, 116, 'x + 3', { a: 'middle' }) + s(165, 105, 'x − 2', { a: 'middle', b: 1, c: C.ok }) + s(262, 105, 'x + 5', { a: 'middle' }) + s(165, 186, 'in comune: il MCD', { a: 'middle', c: C.ok }));
}
function figRisali() {
 var y = [30, 78, 126];
 return T.svg(330, 176, 'Scendendo si fanno le divisioni, risalendo si sostituiscono i resti.', quad(20, 12, 200, 28, C.p) + quad(20, 60, 200, 28, C.p) + quad(20, 108, 200, 28, C.ok) + s(120, y[0] + 1, 'x = f − x · g', { a: 'middle' }) + s(120, y[1] + 1, '1 = g − x · (x)', { a: 'middle' }) + s(120, y[2] + 1, '1 = (1 + x²) g − x f', { a: 'middle', b: 1 }) + F(240, 16, 240, 84, C.p) + s(250, 46, 'scendi', { c: C.p }) + s(250, 62, '(dividi)', { c: C.p }) + F(8, 100, 8, 24, C.s) + s(20, 162, 'risali: metti la prima nella seconda', { c: C.s }));
}
function figMolt() {
 return G({ h: 225, sx: 36, alt: 'Grafico di (x − 1)²(x − 2): in 1 tocca l’asse e torna indietro, in 2 lo attraversa.', x: [0, 2.9, 'x'], y: [-1.2, 1.6, 'y'], tx: [[1, '1'], [2, '2']], ty: [[0, '0']], curve: [{ f: function (x) { return (x - 1) * (x - 1) * (x - 2); }, da: 0.25, a: 2.62, c: C.p }], seg: [[0, 0, 2.8, 0, C.mu]], punti: [[1, 0, C.s], [2, 0, C.ok]], testi: [[0.55, 0.3, 'tocca: molteplicità 2', { c: C.s }], [0.55, 1.1, 'attraversa in 2: molteplicità 1', { c: C.ok }]] });
}
function figReali() {
 return [piano(190, 180, 104, 92, 24, 'Le radici 1, −3 e la coppia 1 più 2i, 1 meno 2i, simmetriche rispetto all’asse reale.', function (p) { var a = p(1, 2), b = p(1, -2), c = p(1, 0), d = p(-3, 0); return L(a[0], a[1], b[0], b[1], C.mu, 1) + P(a[0], a[1], 5, C.s) + P(b[0], b[1], 5, C.s) + P(c[0], c[1], 5, C.p) + P(d[0], d[1], 5, C.p) + s(a[0] + 8, a[1] + 5, '1 + 2i', {}) + s(b[0] + 8, b[1] + 5, '1 − 2i', {}) + s(d[0], d[1] - 10, '−3', { a: 'middle' }) + s(c[0] + 9, c[1] - 8, '1', {}); }),
  T.svg(190, 180, 'Un polinomio reale di grado dispari va da meno infinito a più infinito: deve attraversare l’asse.', F(8, 92, 184, 92, C.mu) + F(95, 156, 95, 8, C.mu) + T.via(function (x) { var u = (x - 95) / 34; return [x, 92 - (u * u * u - 2 * u + 1.6) * 14]; }, 24, 164, C.p) + P(95 + 34 * -1.7156, 92, 5, C.ok) + s(104, 132, 'per forza', { c: C.ok }) + s(95, 174, 'grado dispari', { a: 'middle' }))];
}

SITO.teoria('algebra', 'b2', {
'd2': { filo: 'Interi e polinomi sono parenti stretti: in tutti e due si divide con il resto, e dal resto nasce tutto. Prima chiudi i conti con le equazioni in C, poi impari l’algoritmo di Euclide sui numeri, dove lo vedi bene, e lo rifai identico sui polinomi. Alla fine la divisione ti regala il legame fra radici e fattori: è lo strumento con cui, più avanti, troverai gli autovalori.' },

'd2-1': { domanda: 'Che cosa cambia nella formula di secondo grado se dentro ci sono numeri complessi?', pezzi: [
 ['p', 'Quasi niente. La formula che sai a memoria nasce dal <b>completamento del quadrato</b>, che usa solo somme, prodotti e divisioni: tutte cose che in C funzionano come in R. Cambia un passaggio solo, la radice del discriminante. In R può non esistere; in C esiste sempre, ma te la devi calcolare.'],
 ['h', 'La formula, senza il simbolo di radice'],
 ['f', 'a z² + b z + c = 0<br>z = ' + fr('−b ± δ', '2a') + '<br>con δ² = b² − 4ac', [['a, b, c', 'numeri complessi, a ≠ 0'], ['Δ', 'b² − 4ac, il discriminante'], ['δ', '<b>una</b> radice quadrata di Δ, scelta da te']]],
 ['p', 'Meglio scrivere δ che √Δ. Per un reale positivo «√» indica la radice positiva; per un complesso non c’è una radice più importante dell’altra, sono due opposte. Per fortuna il ± le prende entrambe, quindi la scelta non conta.'],
 ['passi', 'Da dove viene', [
  ['z² + (b/a) z = −c/a', 'dividi per a, che non è zero'],
  ['(z + b/(2a))² = ' + fr('b² − 4ac', '4a²') + '', 'aggiungi b²/(4a²) da entrambe le parti: a sinistra dell’uguale compare un quadrato'],
  ['z + b/(2a) = ± δ/(2a)', 'un numero ha come radici quadrate δ/(2a) e il suo opposto'],
  ['z = (−b ± δ)/(2a)', 'porti b/(2a) dall’altra parte']]],
 ['h', 'Trovare δ'],
 ['p', 'Hai due strade, le stesse del Blocco 1. Se Δ ha un angolo notevole, passa alla forma polare e dimezza l’angolo. Altrimenti poni δ = x + iy con x, y reali e usa <b>tre</b> equazioni:'],
 ['f', 'x² − y² = Re Δ<br>2xy = Im Δ<br>x² + y² = |Δ|', [['prime due', 'parte reale e immaginaria di δ² = Δ'], ['terza', 'i moduli: |δ|² = |Δ|'], ['segno di 2xy', 'dice se x e y hanno segni uguali o contrari']]],
 ['p', 'La terza non aggiunge informazioni nuove, ma ti evita un’equazione di quarto grado: sommi e sottrai con la prima e hai subito x² e y².'],
 ['es', 'coefficienti complessi (costruito)', 'Risolvi z² − (4 + i)z + 5 + 5i = 0.', [
  '(4 + i)² = 16 + 8i − 1 = 15 + 8i.',
  'Δ = 15 + 8i − 4(5 + 5i) = −5 − 12i.',
  '|Δ| = √(25 + 144) = 13. Quindi x² = (13 − 5)/2 = 4 e y² = (13 + 5)/2 = 9.',
  '2xy = −12 è negativo: segni contrari. Scelgo δ = 2 − 3i.',
  'z = (4 + i + 2 − 3i)/2 = 3 − i, oppure z = (4 + i − 2 + 3i)/2 = 1 + 2i.'],
  '3 − i e 1 + 2i. Controllo: la somma fa 4 + i, il prodotto 3 + 6i − i + 2 = 5 + 5i.'],
 ['fig', figEq(), 'Il punto medio è −b/(2a). Le soluzioni si ottengono facendo lo stesso passo nei due versi.'],
 ['err', 'Scrivere anche la soluzione coniugata per abitudine. Le radici vengono a coppie coniugate <b>solo se i coefficienti sono reali</b>. Qui 3 − i e 1 + 2i non lo sono affatto, ed è normale.'],
 ['h', 'Il controllo in dieci secondi'],
 ['f', 'z₁ + z₂ = −b/a &nbsp;&nbsp; z₁ z₂ = c/a', [['perché', 'sviluppa a(z − z₁)(z − z₂) e confronta i coefficienti']]],
 ['p', 'Usalo sempre: un segno sbagliato nella radice di Δ si vede subito nel prodotto.'],
 ['h', 'Quando il grado è 4 ma finto'],
 ['p', 'Se compaiono solo z⁴ e z², poni w = z². Risolvi in w, poi estrai le radici quadrate di <b>ciascuna</b> soluzione: due per due fa quattro.'],
 ['es', 'biquadratica (costruito)', 'Risolvi z⁴ − 3z² − 4 = 0 in C.', [
  'Con w = z²: w² − 3w − 4 = (w − 4)(w + 1) = 0.',
  'w = 4 dà z = ±2.',
  'w = −1 in R non dà nulla; in C dà z = ±i.'],
  '2, −2, i, −i. Quattro radici per un polinomio di grado 4: i conti tornano.'],
 ['p', 'Se Δ = 0 le due soluzioni coincidono: una radice sola, che però <b>conta due volte</b>. Il senso preciso di questa frase è l’argomento della penultima pagina del blocco.'],
 ['ricorda', ['La formula con δ e che cosa è δ.', 'Il completamento del quadrato, rifatto da zero.', 'Le tre equazioni per la radice quadrata cartesiana.', 'Somma e prodotto delle radici come controllo.', 'Perché le soluzioni in generale non sono coniugate.']],
 ['prova', [
  ['Se scegli −δ al posto di δ, che cosa succede?', 'Le due soluzioni si scambiano di posto. L’insieme è lo stesso.'],
  ['Un’equazione di secondo grado in C può non avere soluzioni?', 'No, se a ≠ 0: ogni complesso ha una radice quadrata, quindi δ esiste sempre.'],
  ['Una soluzione di z² − 6z + c = 0 è 3 + i. Qual è l’altra, e quanto vale c?', 'La somma deve fare 6: l’altra è 3 − i. Il prodotto è c = 9 + 1 = 10.']]]
] },

'd2-2': { domanda: 'Come trovi il massimo comun divisore di 391 e 221 senza scomporli?', pezzi: [
 ['p', 'Scomporre in primi va bene finché i numeri sono piccoli. Euclide fa altro: <b>sostituisce la coppia con una più piccola che ha gli stessi divisori comuni</b>, e ripete finché il problema è banale. Funziona perché, se un numero divide sia a sia b, divide anche ciò che avanza dividendo a per b.'],
 ['h', 'La divisione con resto'],
 ['f', 'a = q b + r &nbsp; con 0 ≤ r &lt; |b|', [['a, b', 'interi, b ≠ 0; possono essere negativi'], ['q', 'quoziente'], ['r', 'resto: <b>mai negativo</b>, sempre più piccolo di |b|'], ['b divide a', 'significa r = 0']]],
 ['p', 'La condizione sul resto è ciò che rende q e r <b>unici</b>. Senza, potresti scrivere 7 = 1 · 5 + 2 ma anche 7 = 2 · 5 − 3.'],
 ['es', 'un numero negativo (costruito)', 'Quoziente e resto di −23 diviso 6.', [
  'Verrebbe da dire −3 con resto −5, ma il resto non può essere negativo.',
  'Scendi al multiplo di 6 subito <b>sotto</b> −23: è −24 = −4 · 6.',
  '−23 = −4 · 6 + 1.'], 'q = −4, r = 1.'],
 ['h', 'L’algoritmo di Euclide'],
 ['p', 'Dividi a per b, poi b per il resto, poi il primo resto per il secondo, e così via. L’<b>ultimo resto non nullo</b> è il MCD, scritto GCD(a, b).'],
 ['es', 'GCD(391, 221) (costruito)', 'Applica l’algoritmo.', [
  '391 = 1 · 221 + 170', '221 = 1 · 170 + 51', '170 = 3 · 51 + 17', '51 = 3 · 17 + 0: stop'],
  'GCD(391, 221) = 17.'],
 ['fig', figMattonelle(), 'Lo stesso conto con le mattonelle: togli il quadrato più grande finché puoi, poi passa alla striscia rimasta. L’ultimo quadrato, di lato 17, è il più grande che piastrella tutto.'],
 ['passi', 'Perché funziona', [
  ['r = a − q b', 'ogni divisore comune di a e b divide anche r'],
  ['a = q b + r', 'e viceversa: ogni divisore comune di b e r divide anche a'],
  ['GCD(a, b) = GCD(b, r)', 'le due coppie hanno <b>gli stessi</b> divisori comuni, quindi lo stesso massimo'],
  ['|b| > r₁ > r₂ > … ≥ 0', 'i resti sono interi che calano: prima o poi arrivi a 0'],
  ['GCD(r_k, 0) = r_k', 'all’ultima riga il massimo comun divisore lo leggi. Se r_k è b stesso e b è negativo, prendi |b|']]],
 ['h', 'Risalire: l’identità di Bézout'],
 ['f', 'y a + z b = GCD(a, b)', [['y, z', 'interi, anche negativi; esistono sempre'], ['ipotesi', 'a e b non entrambi nulli']]],
 ['p', 'Si trovano leggendo le divisioni <b>dal basso verso l’alto</b>: isoli il resto e sostituisci. Regola d’oro: non eseguire i prodotti fra quozienti e resti, altrimenti perdi le lettere che stai inseguendo.'],
 ['es', 'Bézout per 391 e 221', 'Scrivi 17 come combinazione.', [
  '17 = 170 − 3 · 51', '51 = 221 − 170, quindi 17 = 170 − 3 · (221 − 170) = 4 · 170 − 3 · 221',
  '170 = 391 − 221, quindi 17 = 4 · (391 − 221) − 3 · 221 = 4 · 391 − 7 · 221'],
  'y = 4, z = −7. Controllo: 4 · 391 = 1564, 7 · 221 = 1547, differenza 17.'],
 ['h', 'A che cosa serve: domare un resto'],
 ['p', 'Domanda tipica: <b>per quale y il resto di a·y diviso n è 1?</b> Vuol dire a·y = 1 + (multiplo di n), cioè a·y + n·z = 1. È Bézout. Quindi si può <b>se e solo se</b> GCD(a, n) = 1.'],
 ['es', 'resto comandato (costruito)', 'Trova y tale che 17y diviso 40 dia resto 1. Poi resto 5.', [
  '40 = 2 · 17 + 6, 17 = 2 · 6 + 5, 6 = 1 · 5 + 1.',
  'Risali: 1 = 6 − 5 = 6 − (17 − 2 · 6) = 3 · 6 − 17 = 3 · 40 − 7 · 17.',
  'y = −7. Aggiungere 40 a y non cambia il resto: va bene anche 33.',
  'Controllo: 17 · 33 = 561, e 561 = 14 · 40 + 1.',
  'Per il resto 5 moltiplica per 5: y = −35, cioè 5. Infatti 17 · 5 = 85 = 2 · 40 + 5.'],
  'Resto 1: y = 33 + 40k. Resto 5: y = 5 + 40k, con k intero.'],
 ['err', 'Con numeri negativi, sbagliare il segno risalendo. Alla fine sostituisci sempre y e z: sono dieci secondi e l’errore salta fuori.'],
 ['ricorda', ['La divisione con resto e la condizione su r.', 'L’algoritmo e quale numero è il MCD.', 'Perché GCD(a, b) = GCD(b, r).', 'Bézout: enunciato e come si risale.', 'Quando si può ottenere resto 1.']],
 ['prova', [
  ['Quanto vale GCD(10, 0)?', '10. Tutti dividono 0, quindi conta solo chi divide 10. Il MCD può superare il più piccolo dei due.'],
  ['Per quale y il resto di 6y diviso 15 è 1?', 'Nessuno: GCD(6, 15) = 3, e 6y − 15z è sempre multiplo di 3.'],
  ['y e z di Bézout sono unici?', 'No. Se aggiungi b/GCD a y e togli a/GCD a z, la somma non cambia.']]]
] },

'd2-3': { domanda: 'Come si divide un polinomio per un altro, e quando ti fermi?', pezzi: [
 ['p', 'È la divisione in colonna delle elementari con le potenze di x al posto delle cifre. Anzi è più facile: non ci sono riporti. A ogni giro <b>cancelli il termine di grado più alto</b>, e ti fermi quando ciò che resta è troppo piccolo. «Piccolo» per gli interi voleva dire valore assoluto; qui vuol dire <b>grado</b>.'],
 ['h', 'Le parole'],
 ['f', 'f(x) = a_nxⁿ + … + a₁x + a₀<br>a_n ≠ 0 &nbsp; ⇒ &nbsp; deg f = n', [['deg', 'il grado: l’esponente più alto con coefficiente non nullo'], ['a_n', 'coefficiente direttore'], ['monico', 'se a_n = 1'], ['deg 0', '−∞ per convenzione; una costante non nulla ha grado 0'], ['C[x], R[x]', 'polinomi a coefficienti complessi, reali']]],
 ['f', 'deg(f g) = deg f + deg g<br>deg(f + g) ≤ max(deg f, deg g)', [['prodotto', 'i direttori si moltiplicano e non fanno mai zero'], ['somma', 'i direttori <b>possono cancellarsi</b>: per questo c’è ≤']]],
 ['idea', 'La convenzione deg 0 = −∞ non è un capriccio: serve a far valere la regola del prodotto anche quando un fattore è 0, e a poter dire «resto di grado minore» comprendendo il resto nullo.'],
 ['h', 'La divisione euclidea'],
 ['f', 'f(x) = q(x) g(x) + r(x)<br>con deg r &lt; deg g', [['f, g', 'polinomi, g ≠ 0'], ['q', 'quoziente'], ['r', 'resto'], ['unici', 'q e r sono determinati; se f e g sono reali, anche q e r lo sono'], ['g divide f', 'significa r = 0']]],
 ['p', 'La ricetta, sempre uguale: <b>dividi</b> il direttore di ciò che hai per il direttore di g, <b>moltiplica</b> g per il risultato, <b>sottrai</b>. Ripeti finché il grado scende sotto quello di g.'],
 ['es', 'due giri (costruito)', 'Dividi f = 3x³ − 5x² + 2x + 4 per g = x² − 2x + 3.', [
  '3x³ diviso x² fa 3x. Calcolo 3x · g = 3x³ − 6x² + 9x.',
  'f − 3x · g = x² − 7x + 4. Il cubo è sparito, come volevo.',
  'x² diviso x² fa 1. Tolgo g: x² − 7x + 4 − x² + 2x − 3 = −5x + 1.',
  'Grado 1, minore di 2: mi fermo.'],
  'q = 3x + 1, r = −5x + 1. Controllo: g(3x + 1) = 3x³ − 5x² + 7x + 3; aggiungi r e ritrovi f.'],
 ['fig', figColonna(), 'Ogni linea orizzontale è una sottrazione. La prima colonna si svuota sempre: se non succede, c’è un errore.'],
 ['err', 'Sottrarre solo il primo termine e sommare gli altri. Il meno vale per <b>tutto</b> il prodotto: conviene riscriverlo già cambiato di segno, come nel disegno. E se manca una potenza, lascia il posto vuoto scrivendo 0.'],
 ['h', 'Perché il risultato è unico'],
 ['passi', 'Dimostrazione', [
  ['q₁g + r₁ = q₂g + r₂', 'supponi due risultati validi per la stessa divisione'],
  ['(q₁ − q₂) g = r₂ − r₁', 'raccogli g'],
  ['deg(r₂ − r₁) &lt; deg g', 'entrambi i resti hanno grado minore di quello di g'],
  ['q₁ − q₂ = 0', 'altrimenti il primo membro avrebbe grado almeno deg g: impossibile'],
  ['r₁ = r₂', 'e quindi anche i resti coincidono']]],
 ['p', 'Conseguenza pratica: se qualcuno ti dà una scrittura f = q g + r con il grado giusto, <b>quella è la divisione</b>, anche se l’ha trovata a occhio. Per esempio x³ + 5 = x · x² + 5 dice subito che dividendo x³ + 5 per x² il resto è 5.'],
 ['h', 'Dividere non bada alle costanti'],
 ['p', 'Se g divide f, anche 7g divide f: basta mettere 1/7 nel quoziente. Nei polinomi le costanti non nulle fanno la parte che negli interi fanno 1 e −1. Per avere un rappresentante solo, si sceglie quello <b>monico</b>: dividi tutto per il coefficiente direttore.'],
 ['p', 'Occhio anche a dove vivono i coefficienti. In R[x] il quoziente può avere frazioni: 2x + 1 divide x² + x/2, con quoziente x/2. Non è una divisione «venuta male».'],
 ['ricorda', ['Grado, coefficiente direttore, monico, deg 0.', 'Grado del prodotto e della somma, con il motivo del ≤.', 'Enunciato della divisione euclidea.', 'La ricetta: dividi, moltiplica, sottrai.', 'La dimostrazione di unicità.']],
 ['prova', [
  ['Dividi x per x² + 1.', 'Quoziente 0, resto x: il grado è già minore. Non c’è niente da fare.'],
  ['Dividendo per un polinomio di grado 3, che forma ha il resto?', 'ax² + bx + c, con qualche coefficiente eventualmente nullo.'],
  ['Se deg f = 6 e deg g = 2, quanto vale deg q?', '4. Il direttore di f viene tutto da q·g, perché r ha grado minore di 2.']]]
] },

'd2-4': { domanda: 'Come trovi i fattori comuni di due polinomi se non sai scomporli?', pezzi: [
 ['p', 'Con i polinomi scomporre è ancora più difficile che con i numeri: dal grado 5 in su non c’è nemmeno una formula generale per le radici. Eppure i <b>fattori comuni</b> si trovano sempre, con sole divisioni. È lo stesso algoritmo degli interi: cambia solo che cosa si intende per «più grande».'],
 ['h', 'Che cosa cerchi'],
 ['f', 'GCD(f, g) = polinomio <b>monico</b><br>di grado massimo che divide f e g', [['f, g', 'polinomi, non entrambi nulli'], ['monico', 'serve a sceglierne uno solo: x − 2 e 8x − 16 dividono le stesse cose'], ['GCD = 1', 'nessun fattore comune: f e g si dicono coprimi']]],
 ['fig', figFattori(), 'Se conoscessi le fattorizzazioni, il MCD sarebbe il prodotto dei fattori comuni. L’algoritmo lo trova senza conoscerle.'],
 ['h', 'L’algoritmo'],
 ['f', 'f = q₁ g + r₁<br>g = q₂ r₁ + r₂<br>r₁ = q₃ r₂ + r₃ …', [['deg', 'cala a ogni riga, quindi il processo finisce'], ['ultimo resto ≠ 0', 'è il MCD <b>a meno di una costante</b>'], ['ultimo passo', 'dividi per il coefficiente direttore']]],
 ['p', 'Il motivo è quello già visto: da r = f − q g segue che i divisori comuni di (f, g) e di (g, r) sono gli stessi. Puoi sostituire la coppia senza perdere nulla.'],
 ['es', 'un passo e la normalizzazione (costruito)', 'Calcola il MCD di f = x³ + 2x² − 5x − 6 e g = 2x² + 6x − 20.', [
  'x³ diviso 2x² fa x/2. f − (x/2) g = −x² + 5x − 6.',
  '−x² diviso 2x² fa −1/2. Aggiungo g/2: −x² + 5x − 6 + x² + 3x − 10 = 8x − 16.',
  'r₁ = 8x − 16, con q₁ = (x − 1)/2.',
  'Divido g per r₁: 2x² + 6x − 20 = (8x − 16)(x + 5)/4. Resto 0.',
  'L’ultimo resto non nullo è 8x − 16. Divido per 8.'],
  'GCD(f, g) = x − 2. Controllo: f(2) = 8 + 8 − 10 − 6 = 0 e g(2) = 8 + 12 − 20 = 0.'],
 ['err', 'Consegnare 8x − 16. Divide sia f sia g, ma non è monico: per definizione il MCD è x − 2. È il punto che si perde più facilmente, perché a quel punto il conto «difficile» è finito.'],
 ['h', 'Una scorciatoia lecita'],
 ['p', 'Mentre cerchi <b>solo il MCD</b> puoi moltiplicare o dividere qualunque resto per una costante non nulla: i divisori non cambiano. Se esce 8x − 16, prosegui con x − 2 e le frazioni spariscono.'],
 ['int', 'Se poi ti servono i coefficienti di Bézout, segnati la costante: chi scrive r₁ = x − 2 al posto di 8(x − 2) e poi risale, sbaglia tutto di un fattore 8. In quel caso conviene tenere i resti come vengono, e dividere una volta sola alla fine.'],
 ['h', 'Tre casi da riconoscere'],
 ['tab', ['Ultimo resto non nullo', 'MCD', 'Che cosa dice'], [
  ['una costante', '1', 'coprimi: nessuna radice comune'],
  ['g stesso', 'g reso monico', 'g divide f'],
  ['altro', 'lui, reso monico', 'c’è un fattore comune vero']]],
 ['p', 'Se uno dei due è già scomposto, l’algoritmo può essere fatica sprecata: prova direttamente se i suoi fattori dividono l’altro. Con (x − 1)(x + 4) basta calcolare l’altro polinomio in 1 e in −4. Il perché preciso, che lega <b>zeri e fattori</b>, arriva due pagine più avanti.'],
 ['h', 'A che cosa serve davvero'],
 ['ul', ['<b>Radici comuni</b>: z₀ è radice sia di f sia di g esattamente quando è radice del MCD. Invece di risolvere due equazioni ne risolvi una, più bassa di grado.', '<b>Semplificare frazioni</b>: f/g si riduce ai minimi termini dividendo sopra e sotto per il MCD.', '<b>Equazioni con il resto</b>: il MCD decide se hanno soluzione, come vedi nella prossima pagina.']],
 ['p', 'L’unicità è lasciata per esercizio nelle note. L’idea: due candidati monici dello stesso grado massimo si dividono a vicenda (entrambi dividono l’ultimo resto, che ha quello stesso grado), quindi differiscono per una costante; ed essendo monici la costante è 1.'],
 ['ricorda', ['Definizione di GCD, con la parola «monico».', 'L’algoritmo e la normalizzazione finale.', 'Perché sostituire (f, g) con (g, r) non perde divisori.', 'Quando puoi buttare via le costanti e quando no.', 'Il legame fra MCD e radici comuni.']],
 ['prova', [
  ['L’ultimo resto non nullo è −3. Qual è il MCD?', '1. Una costante non nulla, resa monica, è 1.'],
  ['Il MCD fra f e 5f, con f = 2x + 6?', 'x + 3: f divide entrambi, ma va reso monico.'],
  ['Due polinomi hanno MCD di grado 2. Quante radici complesse comuni hanno?', 'Due, contate con molteplicità; magari una sola ripetuta.']]]
] },

'd2-5': { domanda: 'Come costruisci un polinomio che, moltiplicato per a e diviso per n, lasci proprio il resto che vuoi?', pezzi: [
 ['p', 'Detta così sembra una magia. In realtà «il resto di a·y diviso n è c» significa soltanto che a·y e c differiscono per un multiplo di n: a·y + n·z = c. Due incognite, y e z, e un’uguaglianza che assomiglia a Bézout. Quindi: prima Bézout, poi un aggiustamento.'],
 ['h', 'L’identità di Bézout'],
 ['f', 'y(x) f(x) + z(x) g(x) = GCD(f, g)', [['y, z', 'polinomi: esistono sempre, non sono unici'], ['come', 'si legge l’algoritmo di Euclide dal basso verso l’alto'], ['ipotesi', 'f e g non entrambi nulli']]],
 ['es', 'due divisioni e si risale (costruito)', 'Trova Bézout per f = x³ + 2x e g = x² + 1.', [
  'f = x · g + x: primo resto r₁ = x.',
  'g = x · x + 1: secondo resto r₂ = 1. Il MCD è 1.',
  'Dal basso: 1 = g − x · r₁.',
  'Sostituisco r₁ = f − x g: 1 = g − x (f − x g).',
  'Raccolgo: 1 = (1 + x²) g − x f.'],
  'y = −x per f, z = x² + 1 per g. Controllo: (x² + 1)² − x(x³ + 2x) = x⁴ + 2x² + 1 − x⁴ − 2x² = 1.'],
 ['fig', figRisali(), 'Scendendo generi i resti, risalendo li elimini uno alla volta. Alla fine devono restare solo f e g.'],
 ['err', 'Risalendo, moltiplicare tutto e semplificare: ottieni 1 = 1, vero e inutile. Tratta f, g e i resti come <b>lettere</b>; i conti si fanno solo sui loro coefficienti.'],
 ['h', 'Il resto comandato'],
 ['f', 'a(x) y(x) = c(x) + (multiplo di n(x))', [['a, n', 'dati, n ≠ 0'], ['c', 'il resto voluto: deve avere <b>deg c &lt; deg n</b>'], ['si può', 'se e solo se GCD(a, n) divide c']]],
 ['passi', 'La strada', [
  ['d = GCD(a, n)', 'algoritmo di Euclide'],
  ['d divide c ?', 'se no, fine: d divide a·y e n, quindi dividerebbe anche il resto. Nessuna soluzione'],
  ['u a + v n = d', 'risali con Bézout; di v non ti importa'],
  ['y₀ = u · (c/d)', 'moltiplica tutto per c/d: a·y₀ differisce da c per un multiplo di n'],
  ['y = resto di y₀ per n/d', 'facoltativo: dà la soluzione di grado più basso']]],
 ['es', 'un resto a scelta (costruito)', 'Trova y tale che (x² + 1) y diviso x³ + 2x dia resto x + 3.', [
  'Dall’esempio sopra il MCD è 1 e (x² + 1)(x² + 1) = 1 + x (x³ + 2x). Quindi u = x² + 1 dà resto 1.',
  'Moltiplico per x + 3: y₀ = (x² + 1)(x + 3) = x³ + 3x² + x + 3.',
  'Riduco: tolgo una volta x³ + 2x e resta y = 3x² − x + 3.',
  'Controllo: (x² + 1)(3x² − x + 3) = 3x⁴ − x³ + 6x² − x + 3.',
  'Tolgo (3x − 1)(x³ + 2x) = 3x⁴ − x³ + 6x² − 2x.'],
  'y = 3x² − x + 3: avanza proprio x + 3.'],
 ['h', 'Tutte le soluzioni'],
 ['f', 'y = y₀ + k(x) · ' + fr('n(x)', 'd(x)') + '', [['k', 'un polinomio qualsiasi'], ['d', 'il MCD di a e n']]],
 ['p', 'Aggiungere a y un multiplo di n/d non cambia il resto: a · n/d è multiplo di n, perché a/d è un polinomio. Se d = 1 ti muovi a passi di n; se d ha grado positivo il passo è più corto e le soluzioni «piccole» sono di più.'],
 ['h', 'Quando il MCD non è 1'],
 ['p', 'Conviene <b>dividere subito tutto per d</b>: a, n e c. L’equazione resta equivalente, i gradi si abbassano e i nuovi a/d e n/d sono coprimi. Per esempio (costruito): vuoi che x(x + 1) y diviso x(x − 1) dia resto 2x. Il MCD è x e divide 2x. Dividi: (x + 1) y diviso x − 1 deve dare resto 2. In 1 il fattore x + 1 vale 2, quindi basta y = 1.'],
 ['p', 'Controllo: x² + x = 1 · (x² − x) + 2x. Il resto è 2x, come richiesto.'],
 ['idea', 'Lo stesso schema vale per interi e polinomi, parola per parola. Se nel compito ti blocchi con i polinomi, prova a chiederti che cosa faresti con 17, 40 e 5.'],
 ['ricorda', ['L’enunciato di Bézout.', 'Come si risale senza fare i prodotti.', 'La condizione di esistenza: GCD(a, n) divide c.', 'La ricetta per y e come abbassarne il grado.', 'La forma di tutte le soluzioni.']],
 ['prova', [
  ['Esiste y tale che x·y diviso x² dia resto 1?', 'No: il MCD è x e non divide 1. Infatti x·y non ha mai termine noto.'],
  ['Si può chiedere resto x² dividendo per x² + 1?', 'No, a prescindere da y: il resto deve avere grado minore di 2.'],
  ['Trovato y₀, come controlli senza rifare Euclide?', 'Moltiplichi per a, dividi per n e guardi il resto.']]]
] },

'd2-6': { domanda: 'Perché se 2 è una radice puoi mettere in evidenza x − 2?', pezzi: [
 ['p', 'A scuola è una ricetta. Qui diventa una riga di dimostrazione, perché hai la divisione con resto: dividendo per x − 2, che ha grado 1, il resto ha grado minore di 1, cioè è un <b>numero</b>. E quel numero lo scopri sostituendo x = 2.'],
 ['h', 'Resto e radici'],
 ['f', 'f(x) = q(x)(x − z₀) + f(z₀)', [['z₀', 'un complesso qualunque'], ['f(z₀)', 'il resto: basta <b>valutare</b>, senza dividere'], ['x − z₀ divide f', 'se e solo se f(z₀) = 0, cioè z₀ è radice']]],
 ['passi', 'Dimostrazione', [
  ['f(x) = q(x)(x − z₀) + r', 'divisione euclidea; deg r &lt; 1, quindi r è costante'],
  ['f(z₀) = q(z₀) · 0 + r', 'valuti in z₀: il primo pezzo sparisce'],
  ['r = f(z₀)', 'il resto è il valore del polinomio']]],
 ['h', 'Una radice alla volta'],
 ['p', 'Il <b>teorema fondamentale dell’algebra</b> garantisce una radice in C a ogni polinomio di grado positivo. Trovata z₁, dividi; se il quoziente ha ancora grado positivo, anche lui ha una radice; dividi ancora. Il grado cala di uno a ogni giro e dopo n giri resta una costante.'],
 ['f', 'f(x) = c (x − z₁)(x − z₂) ⋯ (x − z_n)', [['n', 'il grado di f, n ≥ 1'], ['c', 'il coefficiente direttore'], ['z₁, …, z_n', 'le radici in C, <b>anche ripetute</b>']]],
 ['slide', 'A p. 14 le note numerano le radici da z₀ a z_n con n = deg f: sarebbero n + 1 fattori, uno di troppo. Partendo da z₀ l’ultima è z_{n−1}. Qui numeriamo da 1 a n. Nella stessa pagina, nell’esempio, «q_r» è un refuso per q₃.'],
 ['h', 'Molteplicità'],
 ['p', 'È <b>quante volte</b> il fattore x − z₀ compare. In (x − 1)²(x − 2) la radice 1 ha molteplicità 2, la radice 2 molteplicità 1. «Un polinomio di grado n ha n radici in C» è vero solo contandole così.'],
 ['es', 'scomporre fino in fondo (costruito)', 'Fattorizza f = x³ − 4x² + 5x − 2.', [
  'Provo i divisori di 2. f(1) = 1 − 4 + 5 − 2 = 0: x − 1 divide.',
  'Divido: f = (x − 1)(x² − 3x + 2).',
  'Il quoziente in 1 vale 1 − 3 + 2 = 0: <b>1 è radice di nuovo</b>.',
  'x² − 3x + 2 = (x − 1)(x − 2).'],
  'f = (x − 1)²(x − 2). Radici: 1 con molteplicità 2, 2 con molteplicità 1; in tutto tre.'],
 ['fig', figMolt(), 'Per radici reali la molteplicità si vede: pari, la curva tocca l’asse e torna indietro; dispari, lo attraversa.'],
 ['err', 'Trovata una radice, passare subito ai candidati successivi. Prima <b>riprova la stessa</b> nel quoziente: è l’unico modo per accorgersi che è doppia.'],
 ['h', 'Due aiuti che nelle note non ci sono'],
 ['int', '<b>Radici intere.</b> Se f ha coefficienti interi e z₀ è una radice intera non nulla, z₀ divide il termine noto (se questo non è 0). Dimostrazione: in f(z₀) = 0 tutti i termini tranne a₀ sono multipli di z₀, quindi lo è anche a₀. Ti dice quali numeri provare, non che funzioneranno.'],
 ['int', '<b>Derivata.</b> z₀ ha molteplicità almeno 2 esattamente quando f(z₀) = 0 e f′(z₀) = 0. Nell’esempio f′ = 3x² − 8x + 5, che in 1 vale 3 − 8 + 5 = 0.'],
 ['h', 'Resti di potenze enormi'],
 ['p', 'Il trucco di valutare funziona anche quando il divisore ha grado 2 con due radici distinte: il resto è ax + b, e hai due valutazioni per trovare a e b.'],
 ['es', 'grado 20 senza dividere (costruito)', 'Resto di x²⁰ diviso x² − 3x + 2.', [
  'x² − 3x + 2 = (x − 1)(x − 2). Scrivo x²⁰ = q(x)(x − 1)(x − 2) + ax + b.',
  'In x = 1: 1 = a + b.',
  'In x = 2: 2²⁰ = 1048576 = 2a + b.',
  'Sottraggo: a = 1048575, b = −1048574.'],
  'Resto 1048575x − 1048574. Il quoziente non serve mai: è moltiplicato per zero.'],
 ['p', 'Conseguenza utile: due polinomi di grado al più n che coincidono in n + 1 punti sono <b>uguali</b>. La loro differenza avrebbe n + 1 radici e grado al più n, quindi può essere solo il polinomio nullo.'],
 ['ricorda', ['Il resto per x − z₀ è f(z₀), con dimostrazione.', 'Il teorema fondamentale e la fattorizzazione completa in C.', 'Che cosa è la molteplicità e che cosa vuol dire contare con molteplicità.', 'Come cercare radici intere.', 'Il trucco della valutazione per i resti.']],
 ['prova', [
  ['Un polinomio di grado 4 può avere una sola radice in C?', 'Sì, come (x − 3)⁴: una radice, di molteplicità 4.'],
  ['f di grado 5 è divisibile per (x − 1)² e per (x + 1)³. Che cosa sai?', 'f = c(x − 1)²(x + 1)³: i fattori sono coprimi e il grado è già pieno.'],
  ['Un polinomio di grado 2 si annulla in 0, 1 e 2. Possibile?', 'No: avrebbe tre radici. Solo il polinomio nullo ci riesce.']]]
] },

'd2-7': { domanda: 'Se un polinomio ha coefficienti reali, perché una radice complessa te ne regala un’altra?', pezzi: [
 ['p', 'Il coniugio scambia i con −i. Un polinomio reale non contiene i da nessuna parte: per lui i e −i sono <b>indistinguibili</b>. Quindi se un numero è radice, deve esserlo anche il suo riflesso rispetto all’asse reale. Le formule qui sotto dicono solo questo.'],
 ['h', 'Radici a coppie'],
 ['f', 'f ∈ R[x], &nbsp; f(z₀) = 0<br>⇒ &nbsp; f(z̄₀) = 0', [['R[x]', 'coefficienti <b>tutti reali</b>: senza, è falso'], ['z̄₀', 'il coniugato; se z₀ è reale coincide e non dice nulla di nuovo']]],
 ['passi', 'Dimostrazione', [
  ['a_nz₀ⁿ + … + a₁z₀ + a₀ = 0', 'z₀ è radice'],
  ['ā_nz̄₀ⁿ + … + ā₁z̄₀ + ā₀ = 0', 'coniughi tutto: il coniugio passa dentro somme e prodotti, e 0 resta 0'],
  ['a_nz̄₀ⁿ + … + a₁z̄₀ + a₀ = 0', 'i coefficienti sono reali, quindi uguali ai loro coniugati'],
  ['f(z̄₀) = 0', 'è proprio f calcolato in z̄₀']]],
 ['h', 'La coppia diventa un fattore reale'],
 ['f', '(x − z₀)(x − z̄₀)<br>= x² − 2Re(z₀) x + |z₀|²', [['2Re(z₀)', 'è z₀ + z̄₀, la somma'], ['|z₀|²', 'è z₀z̄₀, il prodotto'], ['Δ', '−4 Im(z₀)², negativo: in R non si spezza oltre']]],
 ['p', 'I singoli fattori hanno coefficienti complessi, il prodotto no. E divide f <b>in R[x]</b>. Le note lo dimostrano così: il resto della divisione sarebbe ax + b con a, b reali; annullandosi in z₀, che non è reale, deve avere a = 0, e poi b = 0.'],
 ['es', 'una radice ne sblocca quattro (costruito)', 'Fattorizza f = x⁴ − 2x² + 16x − 15 sapendo che 1 + 2i è radice.', [
  'I coefficienti sono reali: anche 1 − 2i è radice.',
  'Il fattore: 2Re = 2, modulo quadro 1 + 4 = 5. Quindi x² − 2x + 5.',
  'Divido: x⁴ − 2x² + 16x − 15 = (x² − 2x + 5)(x² + 2x − 3).',
  'x² + 2x − 3 = (x − 1)(x + 3).'],
  'In R[x]: (x² − 2x + 5)(x − 1)(x + 3). In C[x] spezzi anche il primo: (x − 1 − 2i)(x − 1 + 2i).'],
 ['p', 'Se la divisione non viene con resto 0, hai sbagliato il fattore quadratico: quasi sempre il segno di 2Re(z₀).'],
 ['h', 'Come si scompone in R'],
 ['p', '<b>Ogni polinomio reale di grado positivo</b> è una costante per un prodotto di fattori di due soli tipi: di grado 1, uno per ogni radice reale, e di grado 2 con discriminante negativo, uno per ogni coppia coniugata. Altro non esiste.'],
 ['tab', ['', 'in C[x]', 'in R[x]'], [
  ['pezzi minimi', 'grado 1', 'grado 1, oppure grado 2 con Δ &lt; 0'],
  ['quanti', 'n, con molteplicità', 'reali + coppie'],
  ['conto dei gradi', 'n', '(n. reali) + 2 · (n. coppie) = n']]],
 ['fig', figReali(), 'Nel piano le radici di un polinomio reale sono simmetriche rispetto all’asse reale. Il grafico di uno di grado dispari attraversa per forza l’asse x.'],
 ['h', 'Grado dispari: una radice reale c’è'],
 ['p', 'Le radici non reali si accoppiano a due a due, quindi sono in numero <b>pari</b>. Se il totale è dispari, almeno una resta spaiata: è reale. Lo stesso risultato lo ottieni in Analisi, con il teorema degli zeri: agli estremi il polinomio ha segni opposti.'],
 ['p', 'Questo fatto torna utile più avanti: una matrice reale 3 × 3 ha sempre almeno un autovalore reale, perché gli autovalori sono radici di un polinomio reale di grado 3.'],
 ['err', 'Dire «non ha radici reali, quindi non si scompone in R». Falso dal grado 4: x⁴ + 5x² + 4 = (x² + 1)(x² + 4) non ha radici reali e si scompone benissimo. «Nessuna radice» implica «irriducibile» solo per i gradi 2 e 3.'],
 ['es', 'ricostruire il polinomio (costruito)', 'Trova il polinomio reale monico di grado minimo con radici 3 e i.', [
  'I coefficienti reali obbligano ad aggiungere −i.',
  '(x − i)(x + i) = x² + 1.',
  '(x − 3)(x² + 1) = x³ − 3x² + x − 3.'],
  'x³ − 3x² + x − 3. Se ti accontenti di coefficienti complessi bastava (x − 3)(x − i), di grado 2.'],
 ['p', 'Anche la <b>molteplicità</b> si trasmette: se z₀ è doppia, lo è pure z̄₀. Basta dividere per il fattore quadratico e ripetere il ragionamento sul quoziente, che è ancora reale.'],
 ['ricorda', ['Radici coniugate: enunciato, ipotesi, dimostrazione.', 'Il fattore x² − 2Re(z₀)x + |z₀|².', 'I due tipi di fattori in R[x].', 'Perché il grado dispari dà una radice reale.', 'L’esempio di polinomio senza radici reali ma scomponibile.']],
 ['prova', [
  ['Un polinomio reale di grado 4 ha radici 2 + i e 5. La quarta?', '2 − i è la terza; la quarta è spaiata, quindi è reale (magari ancora 5).'],
  ['Un polinomio reale di grado 6 può non avere radici reali?', 'Sì, per esempio x⁶ + 1: tre coppie coniugate.'],
  ['Il polinomio x² − (1 + i)x + i ha radice i. Ha anche −i?', 'No: −1 + i − 1 + i = −2 + 2i, che non è zero. I coefficienti non sono reali, e infatti l’altra radice è 1.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
