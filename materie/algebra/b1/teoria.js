/* Teoria del Blocco 1 di algebra · settimana 1 (funzioni, trigonometria, numeri complessi). Fonti: note di D'Adderio p. 6-10, appunti di Edoardo p. 5-18.
 * Testi, disegni ed esempi scritti da capo: gli esempi "costruiti" non vengono dalle note né dalle schede. Ricalcoli in tests/teoria_algebra_b1_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, arco = T.arco, R = Math.PI / 180;

/* due insiemi con le frecce: A, B = scritte; fr = [[da, a], ...] */
function mappa(alt, titolo, A, B, fre, nome) {
 var y = function (n, i) { return 92 + (i - (n - 1) / 2) * 30; }, el = function (x, c) { return '<ellipse cx="' + x + '" cy="92" rx="30" ry="64" fill="' + c + '" fill-opacity="0.12" stroke="' + c + '" stroke-width="2"/>'; };
 return T.svg(190, 190, alt, el(40, C.p) + el(150, C.s) + s(40, 20, 'X', { a: 'middle', b: 1, c: C.p }) + s(150, 20, 'Y', { a: 'middle', b: 1, c: C.s }) + s(95, 20, nome || 'f', { a: 'middle' }) +
  fre.map(function (f) { return F(48, y(A.length, f[0]), 138, y(B.length, f[1]), C.tx); }).join('') + A.map(function (t, i) { return s(38, y(A.length, i) + 5, t, { a: 'middle' }); }).join('') + B.map(function (t, i) { return s(152, y(B.length, i) + 5, t, { a: 'middle' }); }).join('') + s(95, 180, titolo, { a: 'middle' }));
}
/* piano complesso: centro (ox, oy), unità u */
function piano(w, h, ox, oy, u, alt, d) { return T.svg(w, h, alt, F(8, oy, w - 6, oy, C.mu) + F(ox, h - 8, ox, 8, C.mu) + s(w - 8, oy + 17, 'Re', { a: 'end', c: C.mu, g: 13 }) + s(ox + 7, 18, 'Im', { c: C.mu, g: 13 }) + d(function (a, b) { return [ox + a * u, oy - b * u]; })); }
function figImm() {
 return G({ h: 230, sx: 40, alt: 'Parabola di x quadro meno 4x su R: l’intervallo da 0 a 3 sulle ascisse va a finire nell’intervallo da −4 a 0 sulle ordinate.', x: [-1, 5, 'x'], y: [-5, 5, 'y'], tx: [[0, '0'], [2, '2'], [3, '3']], ty: [[-4, '−4'], [-3, '−3'], [0, '0']],
  curve: [{ f: function (x) { return x * x - 4 * x; }, da: -0.9, a: 4.9, c: C.mu }, { f: function (x) { return x * x - 4 * x; }, da: 0, a: 3, c: C.p }], seg: [[-1, 0, 5, 0, C.mu], [0, -5, 0, 0, C.mu, 1], [3, -5, 3, -3, C.mu, 1], [-1, -4, 2, -4, C.s, 1], [-1, -3, 3, -3, C.mu, 1]], punti: [[0, 0, C.p], [3, -3, C.p], [2, -4, C.s]], testi: [[0.5, 2.6, 'il minimo sta', {}], [0.5, 1.5, 'dentro, non', {}], [0.5, 0.4, 'agli estremi', {}]] });
}
function figRette() {
 var f = function (alt, t, d) { return T.svg(190, 170, alt, F(10, 138, 180, 138, C.mu) + F(20, 150, 20, 10, C.mu) + d + s(95, 164, t, { a: 'middle' })); }, c = function (h, a, b, k) { return T.via(function (x) { return [x, h(x)]; }, a, b, k); };
 return [f('Una retta verticale che taglia la curva una volta sola: è un grafico.', 'verticale: 1 volta', c(function (x) { return 80 - 40 * Math.sin((x - 20) / 24); }, 24, 172, C.p) + L(74, 14, 74, 138, C.s, 1) + P(74, 80 - 40 * Math.sin(54 / 24), 5, C.s)),
  f('Una circonferenza: la retta verticale la taglia due volte, quindi non è un grafico.', 'qui 2 volte: no', arco(96, 76, 46, 0, 360, C.p) + L(110, 14, 110, 138, C.d, 1) + P(110, 76 - Math.sqrt(46 * 46 - 196), 5, C.d) + P(110, 76 + Math.sqrt(46 * 46 - 196), 5, C.d))];
}
function figCerchio() {
 var o = [120, 118], r = 82, q = 50 * R, x = o[0] + r * Math.cos(q), y = o[1] - r * Math.sin(q);
 return T.svg(330, 232, 'Circonferenza di raggio 1: il punto all’angolo θ ha ascissa cos θ e ordinata sin θ.', F(20, o[1], 226, o[1], C.mu) + F(o[0], 222, o[0], 16, C.mu) + arco(o[0], o[1], r, 0, 360, C.mu, 0, 2) + L(o[0], o[1], x, y, C.tx, 0, 2.5) + L(o[0], o[1], x, o[1], C.p, 0, 5) + L(x, o[1], x, y, C.s, 0, 5) + arco(o[0], o[1], 24, 0, 50, C.ok) + P(x, y, 5, C.tx) + s(148, 108, 'θ', { c: C.ok, b: 1 }) + s(146, 137, 'cos θ', { a: 'middle', c: C.p, b: 1 }) + s(x + 32, 74, 'sin θ', { c: C.s, b: 1 }) + s(x + 8, 46, '(cos θ, sin θ)', {}) + s(206, 134, '1', {}) + s(236, 178, 'raggio 1', {}) + s(236, 196, 'antiorario', {}));
}
function figArc() {
 return G({ h: 215, sx: 34, alt: 'Coseno fra 0 e 3 pi greco: la retta y uguale 0,5 lo taglia in tre punti, ma uno solo sta fra 0 e pi greco.', x: [0, 9.8, 'x'], y: [-1.3, 1.5, 'y'], tx: [[Math.PI, 'π'], [2 * Math.PI, '2π'], [3 * Math.PI, '3π']], ty: [[0.5, '½'], [-1, '−1']], aree: [{ f: function () { return 1.1; }, g: function () { return -1.1; }, da: 0, a: Math.PI, c: C.ok }], curve: [{ f: Math.cos, c: C.p, a: 9.5 }], seg: [[0, 0, 9.6, 0, C.mu], [0, 0.5, 9.6, 0.5, C.s, 1]], punti: [[Math.PI / 3, 0.5, C.ok], [5 * Math.PI / 3, 0.5, C.d], [7 * Math.PI / 3, 0.5, C.d]], testi: [[0.2, 1.22, 'zona di arccos', { c: C.ok }]] });
}
function figSomma() {
 return [piano(190, 180, 40, 140, 26, 'Somma di 1 più 3i e 3 più i: il quarto vertice del parallelogramma, 4 più 4i.', function (p) { var a = p(1, 3), b = p(3, 1), c = p(4, 4), o = p(0, 0); return L(a[0], a[1], c[0], c[1], C.mu, 1) + L(b[0], b[1], c[0], c[1], C.mu, 1) + F(o[0], o[1], a[0], a[1], C.p) + F(o[0], o[1], b[0], b[1], C.s) + F(o[0], o[1], c[0], c[1], C.ok) + s(a[0] - 6, a[1] - 6, 'z', { c: C.p, b: 1 }) + s(b[0] + 5, b[1] + 6, 'w', { c: C.s, b: 1 }) + s(c[0] - 14, c[1] - 7, 'z + w', { c: C.ok, b: 1, a: 'middle' }); }),
  piano(190, 180, 40, 92, 26, 'Il coniugato è il riflesso rispetto all’asse reale.', function (p) { var a = p(3, 2), b = p(3, -2), o = p(0, 0); return F(o[0], o[1], a[0], a[1], C.p) + F(o[0], o[1], b[0], b[1], C.d) + L(a[0], a[1], b[0], b[1], C.mu, 1) + s(a[0] + 8, a[1] + 4, 'a + ib', { c: C.p, b: 1 }) + s(b[0] + 8, b[1] + 6, 'a − ib', { c: C.d, b: 1 }); })];
}
function figPolare() {
 return piano(330, 220, 150, 120, 34, 'Il numero −2 più 2i: distanza dall’origine ρ e angolo θ di 135 gradi misurato in verso antiorario.', function (p) { var a = p(-2, 2), o = p(0, 0); return L(a[0], a[1], a[0], o[1], C.mu, 1) + F(o[0], o[1], a[0], a[1], C.p) + arco(o[0], o[1], 30, 0, 135, C.ok, 0, 2.5) + s(186, 96, 'θ = 3π/4', { c: C.ok, b: 1 }) + s(122, 84, 'ρ', { a: 'middle', c: C.p, b: 1 }) + s(a[0] - 8, a[1] - 8, '−2 + 2i', { a: 'middle' }) + s(a[0], o[1] + 18, '−2', { a: 'middle' }) + s(196, 178, 'ρ = 2√2', { c: C.p }) + s(196, 198, 'z = 2√2 e^{i3π/4}', {}); });
}
function figProdotto() {
 return piano(330, 215, 120, 178, 27, 'Moltiplicare per w gira z dell’angolo di w e lo allunga del modulo di w.', function (p) { var q = function (r, a) { return p(r * Math.cos(a * R), r * Math.sin(a * R)); }, o = p(0, 0), z = q(3, 30), w = q(1.8, 45), v = q(5.4, 75); return F(o[0], o[1], z[0], z[1], C.p) + F(o[0], o[1], w[0], w[1], C.s) + F(o[0], o[1], v[0], v[1], C.ok) + arco(o[0], o[1], 62, 30, 75, C.s, 1) + s(z[0] + 6, z[1] + 2, 'z (30°)', { c: C.p, b: 1 }) + s(w[0] - 20, w[1] - 2, 'w', { c: C.s, b: 1 }) + s(v[0] + 10, v[1] + 6, 'zw (75°)', { c: C.ok, b: 1 }) + s(216, 76, 'moduli: ×', {}) + s(216, 96, 'angoli: +', {}); });
}
function figRadici() {
 return piano(330, 230, 118, 116, 44, 'Le quattro radici quarte di −16: vertici di un quadrato sulla circonferenza di raggio 2, la prima a 45 gradi.', function (p) { var o = p(0, 0), V = [45, 135, 225, 315].map(function (a) { return p(2 * Math.cos(a * R), 2 * Math.sin(a * R)); }); return arco(o[0], o[1], 88, 0, 360, C.mu, 1, 1.5) + V.map(function (a, i) { var b = V[(i + 1) % 4]; return L(a[0], a[1], b[0], b[1], C.p, 1); }).join('') + L(o[0], o[1], V[0][0], V[0][1], C.ok) + arco(o[0], o[1], 26, 0, 45, C.ok) + V.map(function (a) { return P(a[0], a[1], 5, C.s); }).join('') + s(152, 104, 'θ/n', { c: C.ok }) + s(V[0][0] + 9, V[0][1] - 2, 'k = 0', {}) + s(V[1][0] - 9, V[1][1] - 2, 'k = 1', { a: 'end' }) + s(V[2][0] - 9, V[2][1] + 12, 'k = 2', { a: 'end' }) + s(V[3][0] + 9, V[3][1] + 12, 'k = 3', {}) + s(228, 76, 'raggio 2', {}) + s(228, 154, 'passo 2π/4', {}); });
}

SITO.teoria('algebra', 'b1', {
'd1': { filo: 'Due attrezzi per tutto il corso. Le <b>funzioni</b>: ogni matrice che incontrerai è una funzione, e «iniettiva» o «suriettiva» torneranno come nucleo e immagine. I <b>numeri complessi</b>: servono perché ogni polinomio abbia le sue radici, e in primavera le radici diventano autovalori. D’Adderio, p. 6–10.' },

'd1-1': { domanda: 'Un distributore ha dei tasti e dei prodotti. Quando funziona bene?', pezzi: [
 ['p', 'Premi un tasto e deve uscire <b>una</b> cosa, sempre la stessa. Due tasti possono dare lo stesso prodotto, e qualche prodotto può non avere nessun tasto: strano, ma il distributore funziona. Quello che non va bene è un tasto che non dà niente, o che oggi dà acqua e domani succo.'],
 ['p', 'Una funzione è questo: una regola che a ogni tasto associa un solo prodotto.'],
 ['h', 'Una funzione è fatta di tre cose'],
 ['f', 'f: X → Y', [['X', '<b>dominio</b>: i tasti, gli elementi da cui parti'], ['Y', '<b>codominio</b>: l’insieme dove dichiari che arrivi'], ['f(x)', 'l’unico elemento di Y associato a x, la sua <b>immagine</b>']]],
 ['p', 'La formula da sola non basta. «x²» non è una funzione finché non dici da dove parti e dove arrivi: se cambi X o Y, hai un’altra funzione con proprietà diverse.'],
 ['fig', [mappa('Quattro elementi mandati in tre su quattro: due vanno nello stesso, uno di Y non è raggiunto.', 'è una funzione', ['1', '2', '3', '4'], ['a', 'b', 'c', 'd'], [[0, 0], [1, 1], [2, 1], [3, 2]]), mappa('Un elemento con due frecce e uno senza: non è una funzione.', 'non lo è', ['1', '2', '3'], ['a', 'b', 'c'], [[0, 0], [0, 1], [1, 2]])], 'Nel primo disegno da ogni elemento di X parte una freccia sola. Nel secondo da 1 ne partono due e da 3 nessuna.'],
 ['h', 'Andare avanti: l’immagine'],
 ['f', 'f(A) = {f(x) | x ∈ A} ⊆ Y', [['A', 'un pezzo del dominio'], ['f(A)', 'tutti i posti dove finisce A'], ['f(X)', 'l’<b>immagine di f</b>: tutto ciò che si raggiunge davvero']]],
 ['p', 'Il codominio lo <b>dichiari</b> tu, l’immagine la <b>calcoli</b>. Nel disegno il codominio è {a, b, c, d}, ma l’immagine è solo {a, b, c}.'],
 ['h', 'Andare indietro: la preimmagine'],
 ['f', 'f^{-1}(B) = {x ∈ X | f(x) ∈ B} ⊆ X', [['B', 'un pezzo del codominio'], ['f^{-1}(B)', 'tutti gli x che finiscono dentro B: può essere vuota']]],
 ['p', 'Nel disegno: f^{-1}({b}) = {2, 3} e f^{-1}({d}) = ∅. Nota che la risposta è sempre un <b>insieme</b>, anche quando contiene un elemento solo.'],
 ['err', 'Leggere f^{-1}(B) come «la funzione inversa calcolata in B». Qui f^{-1} è solo un modo di scrivere «torna indietro»: la preimmagine esiste <b>sempre</b>, anche quando f non si può invertire.'],
 ['h', 'Come si calcolano davvero'],
 ['ul', ['<b>Immagine di un intervallo:</b> guarda come si muove f lì dentro. Gli estremi non bastano: il massimo o il minimo possono stare in mezzo.', '<b>Preimmagine:</b> traduci «f(x) ∈ B» in una equazione o disequazione e risolvila.']],
 ['es', 'avanti e indietro (costruito)', 'f: R → R, f(x) = x² − 4x. Trova f([0, 3]) e f^{-1}({−3}).', [
  'Completi il quadrato: f(x) = (x − 2)² − 4. Il minimo è −4, in x = 2, che sta dentro [0, 3].',
  'Agli estremi: f(0) = 0 e f(3) = 9 − 12 = −3. Il valore più alto è 0.',
  'La funzione passa per tutti i valori in mezzo: f([0, 3]) = [−4, 0].',
  'Preimmagine: x² − 4x = −3, cioè (x − 1)(x − 3) = 0.'],
  'f([0, 3]) = [−4, 0] e f^{-1}({−3}) = {1, 3}.'],
 ['fig', figImm(), 'Guardando solo gli estremi avresti scritto [−3, 0] e perso il pezzo più basso.'],
 ['p', 'Un dettaglio che confonde: se torni indietro da f(A) puoi trovare <b>più</b> di A. Qui f({1}) = {−3}, ma f^{-1}({−3}) = {1, 3}. Il 3 finisce nello stesso posto, quindi rientra.'],
 ['int', 'Perché tutto questo ad algebra? Risolvere un sistema con termine noto b vuol dire trovare la preimmagine di b. E «il sistema ha soluzione» vuol dire che b sta nell’immagine. Dalla settimana 5 lo userai ogni giorno.'],
 ['ricorda', ['Le tre cose che servono per dare una funzione.', 'Differenza fra codominio e immagine.', 'Definizione di f(A) e di f^{-1}(B), con un esempio di preimmagine vuota.', 'Perché per l’immagine di un intervallo gli estremi non bastano.']],
 ['prova', [
  ['A ogni studente associ i suoi libri preferiti. È una funzione dagli studenti ai libri?', 'In generale no: uno può averne due, o nessuno. Diventa una funzione se a ogni studente associ l’<b>insieme</b> dei suoi libri preferiti.'],
  ['f: R → R è costante, f(x) = 7. Immagine di f? Preimmagini di {7} e di {0}?', 'Immagine {7}. La preimmagine di {7} è tutto R, quella di {0} è vuota.'],
  ['Se A ⊆ X, è sempre vero che A ⊆ f^{-1}(f(A))? E l’uguaglianza?', 'La prima sì: ogni x di A finisce in f(A). L’uguaglianza no: possono rientrare altri elementi, come il 3 dell’esempio.']]]
] },

'd1-2': { domanda: 'Quando si può premere «annulla» su una funzione?', pezzi: [
 ['p', 'Hai il risultato e vuoi risalire alla partenza. Può andare storto in due modi. Se due partenze danno lo stesso risultato, non sai da quale venivi. Se il risultato che hai in mano non esce mai, non c’è niente a cui tornare. «Iniettiva» e «suriettiva» sono i nomi di chi evita questi due guai.'],
 ['h', 'Le tre parole'],
 ['f', '<b>iniettiva</b>: f(x) = f(x′) ⇒ x = x′<br><b>suriettiva</b>: per ogni y ∈ Y esiste x ∈ X con f(x) = y<br><b>bigettiva</b>: tutte e due', [['iniettiva', 'in ogni y arriva <b>al massimo</b> una freccia'], ['suriettiva', 'in ogni y arriva <b>almeno</b> una freccia, cioè f(X) = Y'], ['bigettiva', 'in ogni y arriva <b>esattamente</b> una freccia']]],
 ['fig', [mappa('Tre elementi in tre posti diversi su quattro: iniettiva ma non suriettiva.', 'solo iniettiva', ['1', '2', '3'], ['a', 'b', 'c', 'd'], [[0, 0], [1, 1], [2, 3]]), mappa('Quattro elementi che coprono tutti e tre i posti: suriettiva ma non iniettiva.', 'solo suriettiva', ['1', '2', '3', '4'], ['a', 'b', 'c'], [[0, 0], [1, 1], [2, 1], [3, 2]])], 'Conta le frecce che <b>arrivano</b>. Quelle che partono sono sempre una per elemento, altrimenti non è una funzione.'],
 ['h', 'Come si dimostra'],
 ['tab', ['Vuoi dire', 'Che cosa scrivi'], [['è iniettiva', 'parti da f(x) = f(x′) e arrivi a x = x′'], ['non è iniettiva', 'due x diversi con lo stesso valore: ne basta <b>una</b> coppia'], ['è suriettiva', 'prendi y qualsiasi, risolvi f(x) = y e controlla che x stia in X'], ['non è suriettiva', 'un y che non viene mai']]],
 ['err', 'Scrivere «x = x′ ⇒ f(x) = f(x′)» come definizione di iniettiva. Quello è vero per qualunque funzione. L’implicazione utile va <b>dai valori alle partenze</b>.'],
 ['es', 'una frazione (costruito)', 'f: R∖{2} → R, f(x) = 1/(x − 2) + 3. È iniettiva? Suriettiva? Come la rendi bigettiva?', [
  'Iniettiva: da 1/(x − 2) + 3 = 1/(x′ − 2) + 3 togli 3 e rovesci: x − 2 = x′ − 2, quindi x = x′. Sì.',
  'Suriettiva: risolvi y = 1/(x − 2) + 3. Viene x = 2 + 1/(y − 3), che esiste solo se y ≠ 3. Il valore 3 non esce mai: no.',
  'Allora cambi il codominio: g: R∖{2} → R∖{3} con la stessa formula è bigettiva.',
  'E l’inversa l’hai già trovata: g^{-1}(y) = 2 + 1/(y − 3).'],
  'Iniettiva, non suriettiva. Togliendo 3 dal codominio diventa bigettiva.'],
 ['p', 'Nota il trucco: mentre controlli la suriettività <b>stai calcolando l’inversa</b>. Se la x trovata è unica hai anche l’iniettività.'],
 ['h', 'Comporre: una dopo l’altra'],
 ['f', '(g ∘ f)(x) = g(f(x))', [['g ∘ f', 'si legge «g dopo f»: agisce per prima quella <b>più vicina a x</b>'], ['ipotesi', 'f: X → Y e g: Y → Z: l’uscita di f è l’entrata di g'], ['f ∘ g', 'è un’altra funzione, e può perfino non esistere']]],
 ['p', 'Come calze e scarpe: l’ordine conta. L’<b>associatività</b> invece è gratis: h ∘ (g ∘ f) e (h ∘ g) ∘ f fanno entrambe f, poi g, poi h. Ritroverai le stesse due regole nel prodotto di matrici, e per lo stesso motivo.'],
 ['es', 'l’ordine conta (costruito)', 'f(x) = 3x − 1 e g(x) = x² + 2 da R in R. Calcola (g ∘ f)(2) e (f ∘ g)(2).', [
  'g ∘ f: prima f. f(2) = 5, poi g(5) = 25 + 2 = 27.',
  'f ∘ g: prima g. g(2) = 6, poi f(6) = 18 − 1 = 17.'],
  '27 e 17: due funzioni diverse.'],
 ['h', 'L’inversa'],
 ['f', 'f^{-1} ∘ f = Id_X &nbsp; e &nbsp; f ∘ f^{-1} = Id_Y', [['Id_X', 'l’identità: lascia ogni elemento di X dov’è'], ['quando', 'solo se f è <b>bigettiva</b>'], ['f^{-1}: Y → X', 'manda y nell’unico x con f(x) = y']]],
 ['p', 'Per disfare una composizione si parte dall’ultima cosa fatta: (g ∘ f)^{-1} = f^{-1} ∘ g^{-1}. Prima togli le scarpe, poi le calze.'],
 ['err', 'Confondere f^{-1} con 1/f. L’inversa di «moltiplica per 3» è «dividi per 3», non 1/(3x).'],
 ['ricorda', ['Le tre definizioni, dette anche contando le frecce che arrivano.', 'Che cosa si scrive per dimostrare o smentire ognuna.', 'Chi agisce per prima in g ∘ f.', 'Le due identità che definiscono l’inversa e la regola per (g ∘ f)^{-1}.']],
 ['prova', [
  ['X ha 5 elementi e Y ne ha 3. Una funzione X → Y può essere iniettiva?', 'No: 5 frecce in 3 posti, almeno due finiscono insieme.'],
  ['X e Y hanno entrambi 4 elementi e f è iniettiva. È anche suriettiva?', 'Sì: quattro frecce in posti tutti diversi li occupano tutti. Vale per insiemi <b>finiti</b>; con gli infiniti no, per esempio n ↦ n + 1 su N.'],
  ['g ∘ f è l’identità di X. Le due funzioni sono per forza una l’inversa dell’altra?', 'No: manca l’altra metà, f ∘ g = Id_Y. È l’argomento della prossima pagina.']]]
] },

'd1-3': { domanda: 'Se torni indietro funziona in un verso, funziona anche nell’altro?', pezzi: [
 ['p', 'Metti in una stanza grande le tue tre sedie, poi le riporti a casa: tutto torna com’era. Ma se parti dalla stanza grande, che ha anche sedie non tue, il giro completo non la rimette a posto. «Andata e ritorno» può riuscire da una parte sola.'],
 ['h', 'Due mezze inverse'],
 ['f', 'g ∘ f = Id_X : g è inversa <b>a sinistra</b><br>f ∘ g = Id_Y : g è inversa <b>a destra</b>', [['a sinistra', 'esiste se e solo se f è <b>iniettiva</b> (con X non vuoto)'], ['a destra', 'esiste se e solo se f è <b>suriettiva</b>'], ['entrambe', 'f è bigettiva, e allora coincidono: è f^{-1}']]],
 ['p', 'Per non scambiarle: «a sinistra» vuol dire che g è scritta a sinistra di f.'],
 ['h', 'Come si costruisce un’inversa a sinistra'],
 ['p', 'f è iniettiva: ogni y raggiunto ha una sola freccia in arrivo, e g la percorre al contrario. E gli y non raggiunti? Li mandi dove vuoi, per esempio tutti in uno stesso x₀. Quando calcoli g(f(x)) da lì non passi mai. Quella libertà dice anche che l’inversa a sinistra di solito <b>non è unica</b>.'],
 ['fig', [mappa('f manda 1 in a e 2 in b; c non è raggiunto.', 'f iniettiva', ['1', '2'], ['a', 'b', 'c'], [[0, 0], [1, 1]]), T.svg(190, 190, 'g torna indietro: a va in 1, b va in 2, c può andare dove si vuole.', '<ellipse cx="40" cy="92" rx="30" ry="64" fill="' + C.p + '" fill-opacity="0.12" stroke="' + C.p + '" stroke-width="2"/><ellipse cx="150" cy="92" rx="30" ry="64" fill="' + C.s + '" fill-opacity="0.12" stroke="' + C.s + '" stroke-width="2"/>' + s(40, 20, 'X', { a: 'middle', b: 1, c: C.p }) + s(150, 20, 'Y', { a: 'middle', b: 1, c: C.s }) + s(95, 20, 'g', { a: 'middle' }) + F(140, 62, 52, 77, C.tx) + F(140, 92, 52, 106, C.tx) + F(140, 122, 52, 112, C.d, 1) + s(38, 82, '1', { a: 'middle' }) + s(38, 112, '2', { a: 'middle' }) + s(152, 67, 'a', { a: 'middle' }) + s(152, 97, 'b', { a: 'middle' }) + s(152, 127, 'c', { a: 'middle' }) + s(95, 180, 'c: scegli tu', { a: 'middle', c: C.d }))], 'g ∘ f rimette a posto 1 e 2. Ma f ∘ g manda c in b, non in c: da quella parte non è l’identità.'],
 ['h', 'E a destra'],
 ['p', 'f è suriettiva: ogni y ha <b>almeno</b> una freccia in arrivo. Per ogni y ne scegli una e poni g(y) = quella partenza. Poi f(g(y)) = y per forza. Se per qualche y avevi più scelte, anche qui g non è unica.'],
 ['es', 'dai decimali agli interi (costruito)', 'f: R → Z manda ogni numero nella sua parte intera (2,7 va in 2). Ha un’inversa a destra? Ne ha più di una? E a sinistra?', [
  'È suriettiva: ogni intero n è la parte intera di sé stesso. Quindi l’inversa a destra c’è.',
  'Una è g(n) = n. Controllo: f(g(n)) = n.',
  'Un’altra è h(n) = n + 0,5: anche f(h(n)) = n. Quindi non è unica.',
  'Non è iniettiva: 2,1 e 2,7 vanno tutti e due in 2. Niente inversa a sinistra: da 2 non puoi sapere da dove venivi.'],
  'Infinite inverse a destra, nessuna a sinistra.'],
 ['passi', 'Se ci sono tutte e due, sono la stessa', [
  ['g ∘ f = Id_X , f ∘ h = Id_Y', 'g è inversa a sinistra, h a destra'],
  ['g = g ∘ Id_Y = g ∘ (f ∘ h)', 'comporre con l’identità non cambia niente'],
  ['= (g ∘ f) ∘ h = Id_X ∘ h = h', 'sposti le parentesi: la composizione è associativa']]],
 ['p', 'Tre righe da saper rifare: le ritroverai <b>identiche</b> per dimostrare che l’inversa di una matrice è unica.'],
 ['err', 'Verificare solo g ∘ f = Id e concludere «g è l’inversa». Serve anche l’altra. L’eccezione sono gli insiemi finiti con lo stesso numero di elementi (e, vedrai, le matrici quadrate).'],
 ['h', 'Prodotto cartesiano e grafico'],
 ['f', 'X × Y = {(x, y) | x ∈ X, y ∈ Y}<br>Γ_f = {(x, f(x)) | x ∈ X} ⊆ X × Y', [['(x, y)', '<b>coppia ordinata</b>: (1, 2) e (2, 1) sono diverse'], ['Γ_f', 'il <b>grafo</b> di f; per funzioni reali è il disegno di sempre'], ['R² = R × R', 'il piano; R³ e Rⁿ si fanno allo stesso modo']]],
 ['p', 'Se X ha 3 elementi e Y ne ha 4, le coppie sono 3 · 4 = 12: da qui il nome «prodotto».'],
 ['p', 'Un sottoinsieme di X × Y è un grafo quando per <b>ogni</b> x c’è <b>una sola</b> coppia che comincia con x.'],
 ['fig', figRette(), 'La circonferenza x² + y² = 1 non è il grafo di nessuna funzione: a uno stesso x corrispondono due y.'],
 ['tab', ['Retta', 'Che cosa ti dice'], [['verticali', 'una intersezione sola per ogni x del dominio: è una funzione'], ['orizzontali, al massimo una', 'iniettiva'], ['orizzontali, almeno una', 'suriettiva (y nel codominio)']]],
 ['ricorda', ['Iniettiva ⇔ inversa a sinistra; suriettiva ⇔ inversa a destra.', 'Dove manda gli y non raggiunti l’inversa a sinistra.', 'La dimostrazione in tre righe che le due inverse coincidono.', 'La definizione di grafo e il test delle rette.']],
 ['prova', [
  ['f: {1, 2} → {a, b, c} è iniettiva. Quante inverse a sinistra ha?', 'Due: a e b sono obbligati, c può andare in 1 o in 2.'],
  ['{1, 2} × {5} e {5} × {1, 2} sono lo stesso insieme?', 'No: il primo contiene (1, 5) e (2, 5), il secondo (5, 1) e (5, 2).'],
  ['f ha un’inversa a sinistra ma non è bigettiva. Può averne una a destra?', 'No: avrebbe entrambe, quindi sarebbe bigettiva.']]]
] },

'd1-4': { domanda: 'Che cosa ti dice davvero il seno di un angolo di 210°?', pezzi: [
 ['p', 'Alle superiori il seno era «cateto fratto ipotenusa», ma un triangolo rettangolo con un angolo di 210° non esiste. La definizione giusta è più semplice: cammini lungo una circonferenza di raggio 1 e guardi <b>a che altezza sei</b>. A 210° sei sotto l’asse: il seno è negativo.'],
 ['h', 'La circonferenza di raggio 1'],
 ['fig', figCerchio(), 'Parti da (1, 0) e giri in verso antiorario di θ. Dove ti fermi, le due coordinate sono cos θ e sin θ.'],
 ['f', '(cos θ, sin θ) = punto all’angolo θ', [['cos θ', 'ascissa: quanto sei spostato in orizzontale'], ['sin θ', 'ordinata: a che altezza sei'], ['θ', 'in <b>radianti</b>: lunghezza dell’arco. 180° = π'], ['periodo', 'dopo un giro, 2π, ripassi dallo stesso punto']]],
 ['f', 'cos² θ + sin² θ = 1', [['perché', 'Pitagora: il punto dista 1 dall’origine']]],
 ['h', 'Tre valori bastano'],
 ['tab', ['θ', 'cos θ', 'sin θ'], [['π/6 (30°)', '√3/2', '1/2'], ['π/4 (45°)', '√2/2', '√2/2'], ['π/3 (60°)', '1/2', '√3/2']]],
 ['p', 'Per gli altri angoli non serve memoria: trovi quello del primo quadrante con lo stesso «scarto» dall’asse orizzontale, poi metti i segni guardando dove sei.'],
 ['tab', ['Simmetria', 'Che cosa cambia'], [['−θ', 'solo il segno del seno'], ['π − θ', 'solo il segno del coseno'], ['π + θ', 'tutti e due'], ['π/2 − θ', 'seno e coseno si scambiano']]],
 ['es', 'i 210° dell’inizio', 'Quanto valgono cos(7π/6) e sin(7π/6)?', [
  '7π/6 = π + π/6: mezzo giro e poi 30°. Terzo quadrante.',
  'Lo scarto è π/6: i valori sono √3/2 e 1/2, a meno del segno.',
  'Nel terzo quadrante ascissa e ordinata sono negative.'],
  'cos = −√3/2, sin = −1/2.'],
 ['h', 'La tangente'],
 ['f', 'tan θ = ' + fr('sin θ', 'cos θ'), [['significato', 'la <b>pendenza</b> della retta che va dall’origine al punto'], ['ipotesi', 'cos θ ≠ 0: la retta verticale non ha pendenza'], ['periodo', 'π, non 2π: dopo mezzo giro la retta è la stessa']]],
 ['h', 'Tornare all’angolo'],
 ['p', '«Quale angolo ha coseno 1/2?» ha infinite risposte: cos non è iniettiva. Come nella pagina sulle funzioni, si <b>restringe il dominio</b> a un pezzo dove è bigettiva.'],
 ['tab', ['Funzione', 'Risposta sempre in'], [['arccos: [−1, 1] → [0, π]', 'metà superiore'], ['arcsin: [−1, 1] → [−π/2, π/2]', 'metà con ascissa ≥ 0'], ['arctan: R → ]−π/2, π/2[', 'come sopra, estremi esclusi']]],
 ['fig', figArc(), 'Tre angoli con lo stesso coseno. arccos(1/2) è quello nella zona colorata, π/3.'],
 ['err', 'Scrivere arccos(cos x) = x per ogni x. È vero solo se x sta già in [0, π]. Negli altri casi arccos ti dà l’angolo di [0, π] con lo stesso coseno.'],
 ['es', 'arcoseno fuori zona (costruito)', 'Quanto vale arcsin(sin(5π/6))?', [
  '5π/6 non sta in [−π/2, π/2]: la risposta non può essere 5π/6.',
  'sin(5π/6) = sin(π − 5π/6) = sin(π/6) = 1/2.',
  'L’angolo di [−π/2, π/2] con seno 1/2 è π/6.'],
  'π/6.'],
 ['h', 'Risolvere un’equazione'],
 ['f', 'cos x = c : x = ±arccos c + 2kπ<br>sin x = c : x = arcsin c + 2kπ, &nbsp; x = π − arcsin c + 2kπ<br>tan x = c : x = arctan c + kπ', [['k ∈ Z', 'i giri interi'], ['ipotesi', '−1 ≤ c ≤ 1 per le prime due'], ['due famiglie', 'una retta verticale (o orizzontale) taglia la circonferenza in due punti']]],
 ['es', 'con l’argomento non semplice (costruito)', 'Risolvi sin(2x) = −√2/2.', [
  'Poni u = 2x. sin u = −√2/2 per u = −π/4 + 2kπ oppure u = π + π/4 + 2kπ = 5π/4 + 2kπ.',
  'Solo ora torni a x, dividendo per 2 <b>anche</b> 2kπ.'],
  'x = −π/8 + kπ oppure x = 5π/8 + kπ, con k ∈ Z.'],
 ['err', 'Dividere solo l’angolo e lasciare «+ 2kπ»: perdi metà delle soluzioni. Il 2kπ si aggiunge a u, prima di dividere.'],
 ['ricorda', ['La definizione di seno e coseno sulla circonferenza, valida per ogni angolo.', 'La tabella dei tre angoli e come si mettono i segni.', 'Dove prendono valori arccos, arcsin e arctan.', 'Le due famiglie di soluzioni per seno e coseno.']],
 ['prova', [
  ['cos θ = 3/5 e θ è nel quarto quadrante. Quanto vale sin θ?', 'sin² θ = 1 − 9/25 = 16/25, e nel quarto quadrante il seno è negativo: −4/5.'],
  ['Perché arctan non può mai dare 2π/3?', 'Perché 2π/3 è maggiore di π/2. Dà l’angolo della stessa <b>retta</b> nella sua zona, −π/3. È il motivo per cui per l’argomento di un complesso arctan non basta.'],
  ['Quante soluzioni ha cos x = 2 in R?', 'Nessuna: il coseno è un’ascissa sulla circonferenza di raggio 1.']]]
] },

'd1-5': { domanda: 'Che cos’è davvero i, visto che nessun numero al quadrato fa −1?', pezzi: [
 ['p', 'Nessun numero <b>reale</b>. Ma la retta reale è una sola dimensione. Se ti permetti di uscire dalla retta e muoverti in un piano, la richiesta non è più assurda: moltiplicare per i sarà «gira di un quarto di giro». Fallo due volte e sei a mezzo giro, cioè al segno meno.'],
 ['p', 'Quindi un numero complesso è un <b>punto del piano</b> con cui si possono fare i conti.'],
 ['h', 'Forma cartesiana'],
 ['f', 'z = a + ib &nbsp; ↔ &nbsp; (a, b) ∈ R²', [['a = Re(z)', 'parte reale: quanto vai in orizzontale'], ['b = Im(z)', 'parte immaginaria: quanto sali. È un numero <b>reale</b>, senza la i'], ['b = 0', 'z sta sulla retta reale: R è dentro C']]],
 ['p', 'Due complessi sono uguali quando hanno uguali <b>tutte e due</b> le parti. Un’equazione in C vale quindi due equazioni in R: è il modo più usato per risolverle.'],
 ['h', 'Somma e prodotto'],
 ['f', '(a + ib) + (c + id) = (a + c) + i(b + d)<br>(a + ib)(c + id) = (ac − bd) + i(ad + bc)', [['somma', 'componente per componente: regola del parallelogramma'], ['prodotto', 'non impararlo: moltiplica come con le lettere e metti i² = −1'], ['−bd', 'viene da ib · id = i²bd']]],
 ['p', 'Valgono le regole di sempre: l’ordine non conta, le parentesi si spostano, si raccoglie. Ciò che <b>si perde</b> è l’ordinamento: «z < w» fra complessi non ha senso.'],
 ['fig', figSomma(), 'La somma è quella delle frecce. Il coniugato è lo specchio rispetto all’asse reale.'],
 ['h', 'Coniugato e modulo'],
 ['f', 'z̄ = a − ib &nbsp; |z| = √(a² + b²) &nbsp; z z̄ = |z|²', [['z̄', '<b>coniugato</b>: cambia segno solo la parte immaginaria'], ['|z|', '<b>modulo</b>: distanza dall’origine, reale e ≥ 0'], ['z z̄', 'è reale: ecco a che cosa serve il coniugato']]],
 ['passi', 'Perché z z̄ è reale', [
  ['(a + ib)(a − ib) = a² − (ib)²', 'somma per differenza'],
  ['= a² − i²b² = a² + b²', 'i² = −1 gira il segno: i termini con la i sono spariti']]],
 ['ul', ['Il coniugato rispetta le operazioni: il coniugato di z + w è z̄ + w̄, quello di zw è z̄ w̄.', '|zw| = |z| |w|: i moduli si moltiplicano.', '|z + w| ≤ |z| + |w|: in un triangolo un lato non supera la somma degli altri due.', 'z + z̄ = 2 Re(z) e z − z̄ = 2i Im(z).']],
 ['err', 'Scrivere |z + w| = |z| + |w|. Con z = 3 e w = 4i: |3 + 4i| = 5, non 7.'],
 ['h', 'Dividere'],
 ['p', 'Il problema è la i al denominatore. Si risolve come con le radici: moltiplichi sopra e sotto per il coniugato <b>del denominatore</b>.'],
 ['f', 'z^{-1} = ' + fr('z̄', '|z|²'), [['ipotesi', 'z ≠ 0'], ['perché', 'z · z̄/|z|² = |z|²/|z|² = 1']]],
 ['es', 'una divisione (costruito)', 'Scrivi (5 + i)/(2 − 3i) come a + ib.', [
  'Moltiplichi sopra e sotto per 2 + 3i.',
  'Sotto: 2² + 3² = 13.',
  'Sopra: (5 + i)(2 + 3i) = 10 + 15i + 2i + 3i² = 7 + 17i.'],
  '7/13 + (17/13) i. Controllo: moltiplicando per 2 − 3i torna 5 + i.'],
 ['h', 'zw = 0'],
 ['p', 'Se z ≠ 0 puoi moltiplicare zw = 0 per z^{-1} e resta w = 0. Quindi un prodotto è zero solo se lo è uno dei fattori, come nei reali. Ti sembra ovvio? Con le <b>matrici</b> non sarà più vero.'],
 ['es', 'un’equazione con il coniugato (costruito)', 'Trova z con z + 2z̄ = 9 − 4i.', [
  'Poni z = a + ib: a + ib + 2a − 2ib = 3a − ib.',
  'Uguagli le parti: 3a = 9 e −b = −4.',
  'a = 3, b = 4.'],
  'z = 3 + 4i. Quando compaiono z̄ o |z|, passa ad a e b: l’equazione non è un polinomio in z.'],
 ['ricorda', ['z come punto del piano; Re e Im sono numeri reali.', 'Prodotto fatto con i² = −1.', 'z z̄ = |z|², con la dimostrazione, e la formula dell’inverso.', 'Le proprietà di coniugato e modulo, e perché la quarta è una disuguaglianza.']],
 ['prova', [
  ['Im(4 − 7i) vale −7 oppure −7i?', '−7: la parte immaginaria è un numero reale.'],
  ['z = z̄. Che cosa sai di z?', 'È reale: il riflesso di z coincide con z solo sull’asse reale (b = −b, quindi b = 0).'],
  ['Quanto vale |(3 + 4i)/(5 − 12i)|, senza dividere?', 'Rapporto dei moduli: 5/13.']]]
] },

'd1-6': { domanda: 'Come calcoli (1 + i) alla cinquantesima senza fare cinquanta prodotti?', pezzi: [
 ['p', 'Con a e b il prodotto è un pasticcio. Il motivo è che moltiplicare, nel piano, vuol dire <b>girare e allungare</b>, e con ascissa e ordinata non si vede. Se descrivi il punto con «quanto è lontano» e «in che direzione», il prodotto diventa banale: distanze moltiplicate, angoli sommati.'],
 ['h', 'Modulo e argomento'],
 ['f', 'z = ρ e^{iθ} = ρ (cos θ + i sin θ)', [['ρ = |z|', 'distanza dall’origine, √(a² + b²)'], ['θ = arg z', 'angolo dal semiasse reale positivo, <b>antiorario</b>, in [0, 2π['], ['e^{iθ}', 'per ora solo un’abbreviazione di cos θ + i sin θ (Eulero)'], ['ipotesi', 'z ≠ 0: lo zero non ha direzione, quindi non ha argomento']]],
 ['slide', 'A p. 9 le note dicono che l’argomento è l’angolo «in senso orario». È un refuso: la figura della stessa pagina e le radici di p. 10 lo misurano in senso antiorario, e qui si fa così.'],
 ['fig', figPolare(), 'Le due descrizioni dello stesso punto: (−2, 2) con ascissa e ordinata, (2√2, 3π/4) con distanza e angolo.'],
 ['h', 'Passare da una all’altra'],
 ['f', 'a = ρ cos θ &nbsp; b = ρ sin θ<br>θ = arccos' + fr('a', 'ρ') + ' se b ≥ 0<br>θ = 2π − arccos' + fr('a', 'ρ') + ' se b < 0', [['perché due casi', 'arccos risponde solo nella metà superiore; sotto l’asse si completa il giro']]],
 ['err', 'Usare θ = arctan(b/a) e basta. Per −2 + 2i viene arctan(−1) = −π/4, che è la direzione <b>opposta</b>. La pendenza non distingue un punto dal suo opposto: guarda sempre in che quadrante sei.'],
 ['es', 'nel terzo quadrante (costruito)', 'Forma polare di z = −3 − i√3.', [
  'ρ = √(9 + 3) = 2√3.',
  'cos θ = −3/(2√3) = −√3/2 e sin θ = −√3/(2√3) = −1/2.',
  'Terzo quadrante, scarto π/6: θ = π + π/6 = 7π/6.'],
  'z = 2√3 e^{i7π/6}.'],
 ['h', 'Il prodotto'],
 ['f', 'ρ₁e^{iθ₁} · ρ₂e^{iθ₂} = ρ₁ρ₂ e^{i(θ₁ + θ₂)}', [['moduli', 'si moltiplicano'], ['argomenti', 'si sommano; se superi 2π togli un giro']]],
 ['passi', 'Da dove viene', [
  ['(cos θ₁ + i sin θ₁)(cos θ₂ + i sin θ₂)', 'i moduli escono fuori, restano gli angoli'],
  ['(cos θ₁ cos θ₂ − sin θ₁ sin θ₂)<br>+ i(sin θ₁ cos θ₂ + cos θ₁ sin θ₂)', 'prodotto cartesiano, con i² = −1'],
  ['cos(θ₁ + θ₂) + i sin(θ₁ + θ₂)', 'sono proprio le formule di addizione']]],
 ['p', 'Ecco perché il simbolo e^{iθ} è comodo: si comporta come una potenza vera, gli esponenti si sommano. E se le formule di addizione non te le ricordi, le ricavi da qui al volo.'],
 ['fig', figProdotto(), 'Moltiplicare per w è un <b>movimento</b> del piano: rotazione di arg w e ingrandimento di |w|.'],
 ['p', 'Per esempio i = e^{iπ/2} ha modulo 1: moltiplicare per i è una rotazione di un quarto di giro, senza allungare. Mettila accanto alle matrici di rotazione del Blocco 4: è lo stesso movimento.'],
 ['h', 'Potenze, inverso, quoziente'],
 ['f', 'zⁿ = ρⁿ e^{inθ} &nbsp; z^{-1} = ' + fr('1', 'ρ') + ' e^{−iθ}<br>z̄ = ρ e^{−iθ}', [['zⁿ', 'n volte lo stesso giro'], ['z^{-1}', 'giri al contrario e rimpicciolisci'], ['quoziente', 'moduli divisi, argomenti sottratti']]],
 ['es', 'la potenza dell’inizio (costruito)', 'Calcola (1 + i)⁵⁰.', [
  'ρ = √2 e θ = π/4.',
  'ρ⁵⁰ = 2²⁵ = 33554432.',
  'nθ = 50π/4 = 12π + π/2: sei giri interi e un quarto.',
  'Quindi (1 + i)⁵⁰ = 2²⁵ e^{iπ/2}.'],
  '33554432 i.'],
 ['p', 'La regola pratica: <b>prodotti, potenze e quozienti in polare; somme in cartesiana</b>. Se un’espressione ha tutt’e due, fai prima il pezzo moltiplicativo in polare, torni ad a + ib, poi sommi.'],
 ['p', 'Anche le <b>regioni</b> si leggono così: 1 ≤ |z| ≤ 2 è una corona circolare, 0 ≤ arg z ≤ π/2 è uno spicchio, |z − w| = 3 è la circonferenza di centro w e raggio 3.'],
 ['ricorda', ['Definizione di modulo e argomento, con la formula a due casi.', 'Perché arctan(b/a) può sbagliare di mezzo giro.', 'Il prodotto in polare, con la dimostrazione.', 'Che movimento del piano è moltiplicare per w.', 'Potenza e inverso in polare.']],
 ['prova', [
  ['Che cosa fa al piano la moltiplicazione per −2?', '−2 = 2e^{iπ}: mezzo giro e raddoppio.'],
  ['|z| = 1. Quanto vale z^{-1}?', 'z̄: quando il modulo è 1, inverso e coniugato coincidono.'],
  ['arg z = 3π/2 e arg w = π. Quanto vale arg(zw)?', '5π/2, che supera un giro: togli 2π e viene π/2.']]]
] },

'd1-7': { domanda: 'Perché in C la radice cubica di 8 non è soltanto 2?', pezzi: [
 ['p', 'Elevare alla terza triplica gli angoli. Quindi per avere angolo 0 puoi partire da 0, ma anche da un terzo di giro: triplicato fa un giro intero, e sei di nuovo in 0. O da due terzi. Tre partenze diverse, stesso arrivo.'],
 ['h', 'La formula'],
 ['f', 'x^n = ρ e^{iθ} &nbsp; ⇔ &nbsp; x = ⁿ√ρ · e^{i(θ + 2kπ)/n}<br>k = 0, 1, …, n − 1', [['ⁿ√ρ', 'l’unica radice <b>reale positiva</b> del modulo'], ['θ/n', 'la prima direzione'], ['2kπ/n', 'le altre, a passi uguali'], ['ipotesi', 'z = ρe^{iθ} ≠ 0; se z = 0 l’unica radice è 0']]],
 ['passi', 'Da dove viene', [
  ['x = r e^{iφ} , x^n = r^n e^{inφ}', 'scrivi la radice in polare: è l’incognita'],
  ['r^n = ρ , nφ = θ + 2kπ', 'due complessi sono uguali se hanno stesso modulo e stesso angolo, <b>a meno di giri</b>'],
  ['r = ⁿ√ρ , φ = (θ + 2kπ)/n', 'r è positivo, quindi unico; φ no'],
  ['k = 0, …, n − 1', 'con k = n l’angolo è aumentato di un giro intero: ritrovi la prima']]],
 ['p', 'Tutta la faccenda sta in quel «+ 2kπ». Se lo dimentichi, trovi una radice sola.'],
 ['h', 'Il disegno prima dei conti'],
 ['p', 'Le radici n-esime sono i <b>vertici di un poligono regolare</b> con n lati, centrato nell’origine. Ti basta trovarne una: le altre le ottieni girando di 2π/n.'],
 ['es', 'le radici quarte di −16', 'Trova tutti gli x ∈ C con x⁴ = −16.', [
  '−16 = 16 e^{iπ}: ρ = 16, θ = π.',
  'Modulo delle radici: la radice quarta di 16 è 2.',
  'Angoli: (π + 2kπ)/4, cioè π/4, 3π/4, 5π/4, 7π/4.',
  'La prima: 2(√2/2 + i√2/2) = √2 + i√2. Le altre cambiando i segni.'],
  'x = ±√2 ± i√2, tutte e quattro le combinazioni. Nessuna è reale, come è giusto: una potenza quarta reale non è negativa.'],
 ['fig', figRadici(), 'La prima non sta a 0° ma a θ/n = 45°. Poi si gira di un quarto di giro alla volta.'],
 ['err', 'Partire sempre da 1 sull’asse reale. Succede solo se θ = 0, cioè se z è un reale positivo. In generale il poligono è ruotato di θ/n.'],
 ['h', 'Radici quadrate: anche senza angolo'],
 ['p', 'Per n = 2 le radici sono due e <b>opposte</b> (mezzo giro). Se l’angolo non è notevole conviene la via cartesiana: cerchi x = a + ib con x² = z.'],
 ['es', 'radice di un numero «brutto» (costruito)', 'Trova le radici quadrate di 5 + 12i.', [
  '(a + ib)² = a² − b² + 2iab: serve a² − b² = 5 e 2ab = 12.',
  'Terza equazione, dai moduli: a² + b² = |5 + 12i| = √(25 + 144) = 13.',
  'Sommi e dividi: a² = (13 + 5)/2 = 9. Sottrai: b² = (13 − 5)/2 = 4.',
  '2ab = 12 > 0: a e b hanno lo <b>stesso segno</b>.'],
  '±(3 + 2i). Controllo: 9 − 4 + 12i = 5 + 12i.'],
 ['p', 'Così risolvi anche le equazioni di secondo grado a coefficienti complessi: la formula è la solita, (−b ± δ)/(2a), dove δ è <b>una</b> delle radici quadrate del discriminante. Quale scegli non importa, il ± pensa all’altra.'],
 ['h', 'Le radici dell’unità'],
 ['f', '1, w, w², …, w^{n−1} &nbsp; con w = e^{2πi/n}', [['w', 'la prima dopo 1; le altre sono sue potenze'], ['somma', '1 + w + … + w^{n−1} = 0 per n ≥ 2: il baricentro del poligono è l’origine']]],
 ['h', 'Il teorema che sta sotto'],
 ['p', '<b>Teorema fondamentale dell’algebra</b>: ogni polinomio di grado positivo a coefficienti in C ha almeno una radice in C. Le note lo enunciano senza dimostrarlo, e avvertono che nessuna dimostrazione è semplice. È il motivo per cui ci si prende il disturbo dei complessi: in R il polinomio x² + 1 non ha radici, in C non ti capita mai. La settimana 2 parte da qui.'],
 ['ricorda', ['La formula delle radici n-esime e perché k si ferma a n − 1.', 'La dimostrazione, con il «+ 2kπ» al posto giusto.', 'Il poligono: quanti vertici, quale raggio, dove sta il primo.', 'Il metodo cartesiano per le radici quadrate, con la terza equazione.', 'L’enunciato del teorema fondamentale dell’algebra.']],
 ['prova', [
  ['Sai che 1 + 2i è una radice quarta di un certo z. Le altre tre?', 'Gira di un quarto di giro, cioè moltiplica per i: −2 + i, −1 − 2i, 2 − i. Non serve sapere quanto vale z.'],
  ['Quante radici quinte reali ha −1?', 'Una, −1. Le altre quattro sono non reali e a coppie simmetriche rispetto all’asse reale.'],
  ['Perché con k = n non trovi una radice nuova?', 'L’angolo diventa θ/n + 2π: un giro intero in più, stesso punto.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
