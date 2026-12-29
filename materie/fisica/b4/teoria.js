/* Teoria del Blocco 4 di fisica · capitolo 5 (attrito, moto circolare, riferimenti accelerati). Fonti: lezioni del prof (libro delle lezioni,
 * p. 97-125), appunti di Edoardo p. 14-16, Tipler cap. 5. Testi, disegni ed esempi scritti da capo: gli esempi con "numeri inventati" non vengono
 * dalle schede, e dove una scheda chiede proprio quel conto la pagina si ferma prima. Ricalcoli in tests/teoria_fisica_b4_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, via = T.via, arco = T.arco, suolo = T.suolo, cassa = T.cassa, R = Math.PI / 180;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; }, SF = 'Σ' + V('F');
/* rampa che scende verso destra: x1..x2, base y, angolo q; punto(t, h) = punto lungo la rampa a frazione t, alto h sopra di lei */
function rampa(x1, x2, y, q) { var H = (x2 - x1) * Math.tan(q * R); return { svg: '<polygon points="' + x1 + ',' + y + ' ' + x2 + ',' + y + ' ' + x1 + ',' + (y - H).toFixed(1) + '" fill="' + C.mu + '" fill-opacity=".14" stroke="' + C.mu + '" stroke-width="2"/>', punto: function (t, h) { return [x1 + (x2 - x1) * t + h * Math.sin(q * R), y - H + H * t - h * Math.cos(q * R)]; } }; }

function figAttrito() {
 return G({ h: 215, sx: 48, alt: 'Attrito in funzione della spinta: cresce uguale alla spinta fino alla soglia di 98 newton, poi cade a 59 e resta costante.', x: [0, 170, 'spinta (N)'], y: [0, 120, 'attrito (N)'], tx: [[60, '60'], [98.1, '98'], [140, '140']], ty: [[58.9, '59'], [98.1, '98']], seg: [[0, 0, 98.1, 98.1, C.p], [98.1, 98.1, 98.1, 58.9, C.mu, 1], [98.1, 58.9, 160, 58.9, C.d], [0, 98.1, 98.1, 98.1, C.mu, 1], [0, 58.9, 98.1, 58.9, C.mu, 1]], testi: [[60, 32, 'fermo:', { c: C.p }], [60, 18, 'attrito = spinta', { c: C.p }], [106, 45, 'striscia: μ_d N', { c: C.d }]] });
}
function figSaliScendi() {
 var f = function (t, su, alt) { var r = rampa(8, 182, 170, 30), c = r.punto(0.46, 13), dx = Math.cos(30 * R), dy = Math.sin(30 * R), k = su ? 1 : -1, v = r.punto(0.46, 34), w = 52; return T.svg(190, 210, alt, s(95, 18, t, { a: 'middle', b: 1 }) + r.svg + cassa(c[0] - 17, c[1] - 13, 34, 26, '', 30) + F(v[0] + k * 22 * dx, v[1] + k * 22 * dy, v[0] - k * 22 * dx, v[1] - k * 22 * dy, C.p) + s(v[0] + 8, v[1] - 12, 'v', { c: C.p, b: 1 }) + F(c[0], c[1], c[0], c[1] + 60, C.tx) + s(c[0] - 8, c[1] + 50, 'mg', { a: 'end' }) + F(c[0] + k * 17 * dx, c[1] + k * 17 * dy, c[0] + k * w * dx, c[1] + k * w * dy, C.d) + (su ? s(c[0] + 44, c[1] + 14, 'attrito', { c: C.d, g: 13 }) : s(c[0] - 44, c[1] - 36, 'attrito', { c: C.d, g: 13, a: 'middle' }))); };
 return [f('sale', 1, 'Il blocco sale lungo il piano: l’attrito punta verso il basso, insieme alla componente del peso.'), f('scende', 0, 'Il blocco scende: l’attrito punta verso l’alto, contro la componente del peso.')];
}
function figSovrapposti() {
 return [T.svg(190, 170, 'Forza applicata al corpo di sotto: l’attrito trascina in avanti quello di sopra.', s(95, 18, 'tiri quello sotto', { a: 'middle', b: 1 }) + suolo(6, 184, 140) + cassa(30, 94, 100, 46, 'M') + cassa(52, 60, 50, 34, 'm') + F(130, 117, 182, 117, C.p) + s(150, 109, 'F', { c: C.p, b: 1 }) + F(102, 86, 140, 86, C.d) + F(30, 102, 6, 102, C.d) + s(108, 76, 'su m: avanti', { c: C.d, g: 13 }) + s(8, 160, 'su M: indietro', { c: C.d, g: 13 })),
  T.svg(190, 170, 'Forza applicata al corpo di sopra: l’attrito trascina in avanti quello di sotto.', s(95, 18, 'tiri quello sopra', { a: 'middle', b: 1 }) + suolo(6, 184, 140) + cassa(30, 94, 100, 46, 'M') + cassa(52, 60, 50, 34, 'm') + F(102, 70, 154, 70, C.p) + s(128, 62, 'F', { c: C.p, b: 1 }) + F(52, 86, 18, 86, C.d) + F(130, 104, 158, 104, C.d) + s(4, 76, 'su m', { c: C.d, g: 13 }) + s(136, 124, 'su M', { c: C.d, g: 13 }))];
}
function figCuneo() {
 var r = rampa(60, 270, 170, 30), c = r.punto(0.4, 15), q = 30 * R;
 return T.svg(330, 205, 'Blocco su un cuneo libero di scivolare. Il blocco preme il cuneo e lo fa andare verso sinistra; la normale sul blocco è perpendicolare alla rampa.', r.svg + suolo(8, 322, 171) + cassa(c[0] - 20, c[1] - 15, 40, 30, 'm', 30) + s(88, 152, 'M', { b: 1 }) + F(c[0] + 8, c[1] - 14, c[0] + 8 + 62 * Math.sin(q), c[1] - 14 - 62 * Math.cos(q), C.p) + s(c[0] + 48, c[1] - 58, 'N su m', { c: C.p }) + F(r.punto(0.4, 0)[0], r.punto(0.4, 0)[1], r.punto(0.4, -54)[0], r.punto(0.4, -54)[1], C.d) + s(r.punto(0.4, -54)[0] + 14, r.punto(0.4, -54)[1] + 2, 'N su M', { c: C.d }) + F(52, 130, 10, 130, C.s) + s(20, 120, 'A', { c: C.s, b: 1 }) + F(r.punto(0.62, 20)[0], r.punto(0.62, 20)[1], r.punto(0.86, 20)[0], r.punto(0.86, 20)[1], C.s) + s(r.punto(0.74, 34)[0], r.punto(0.74, 34)[1], 'a, dal cuneo', { c: C.s, g: 13 }));
}
function figLimite() {
 return G({ h: 220, sx: 44, alt: 'Velocità in caduta con resistenza lineare e quadratica: stessa partenza e stessa velocità limite, ma la quadratica ci arriva prima.', x: [0, 4.3, 't'], y: [0, 1.25, 'v'], tx: [[1, 'τ'], [2, '2τ'], [3, '3τ']], ty: [[1, 'v_t']], curve: [{ f: function (x) { return 1 - Math.exp(-x); }, da: 0, a: 4, c: C.p }, { f: function (x) { return Math.tanh(x); }, da: 0, a: 4, c: C.d }, { f: function (x) { return x; }, da: 0, a: 1.15, c: C.mu, tr: 1 }], seg: [[0, 1, 4.2, 1, C.mu, 1]], testi: [[1.25, 1.12, 'senza aria: gt', {}], [1.9, 0.55, 'sopra: quadratica', { c: C.d }], [1.9, 0.4, 'sotto: lineare', { c: C.p }]] });
}
function figCurve() {
 var piana = T.svg(200, 200, 'Auto in curva piana vista da dietro: peso e normale si annullano, l’attrito punta verso il centro.', s(100, 18, 'curva piana', { a: 'middle', b: 1 }) + suolo(10, 190, 130) + cassa(74, 96, 52, 30) + F(100, 96, 100, 44, C.p) + F(100, 126, 100, 180, C.tx) + F(74, 122, 28, 122, C.d) + s(108, 58, 'N', { c: C.p, b: 1 }) + s(108, 176, 'mg', {}) + s(12, 112, 'attrito', { c: C.d, g: 13 }) + s(8, 150, '← centro', { g: 13 }));
 var q = 25 * R, y = 100, n = 62 / Math.cos(q);
 var sopra = T.svg(200, 200, 'Curva sopraelevata senza attrito: la normale è inclinata verso il centro e la sua parte orizzontale fa da centripeta.', s(100, 18, 'sopraelevata, liscia', { a: 'middle', b: 1 }) + '<polygon points="16,162 190,162 190,81" fill="' + C.mu + '" fill-opacity=".14" stroke="' + C.mu + '" stroke-width="2"/>' + cassa(82, y - 4, 52, 28, '', -25) + F(108, y + 10, 108 - n * Math.sin(q), y + 10 - n * Math.cos(q), C.p) + F(108, y + 10, 108, y + 72, C.tx) + F(108, y + 10, 108 - n * Math.sin(q), y + 10, C.d, 1) + s(66, 46, 'N', { c: C.p, b: 1 }) + s(116, y + 50, 'mg', {}) + s(70, 104, 'N sin θ', { c: C.d, g: 13, a: 'end' }) + s(58, 158, 'θ', {}) + s(8, 182, '← centro', { g: 13 }));
 return [piana, sopra];
}
function figConico() {
 var q = 32 * R, l = 118, x = 160, y = 24, X = x + l * Math.sin(q), Y = y + l * Math.cos(q), W = 52, el = via(function (a) { return [x + l * Math.sin(q) * Math.cos(a), Y + 15 * Math.sin(a)]; }, 0, 6.283, C.mu, 1, 2);
 return T.svg(330, 200, 'Pendolo conico: la massa gira su un cerchio orizzontale. La tensione è lungo il filo, il peso verso il basso, la somma punta al centro.', suolo(110, 210, y) + el + L(x, y, x, Y, C.mu, 1) + L(x, y, X, Y, C.tx) + F(X, Y, X - W * Math.tan(q), Y - W, C.p) + F(X, Y, X, Y + W, C.tx) + F(X, Y, X - W * Math.tan(q), Y, C.d) + P(X, Y, 8, C.tx) + s(x + 6, y + 48, 'θ', {}) + s(X - 14, Y - 56, 'T', { c: C.p, b: 1 }) + s(X + 8, Y + 48, 'mg', {}) + s(X + 16, Y + 4, 'somma', { c: C.d, g: 13 }) + s(x - 10, Y + 38, 'r = L sin θ', { g: 13, a: 'middle' }));
}
function figGiro() {
 var c = [120, 118], r = 82;
 return T.svg(330, 230, 'Giro della morte: in cima peso e normale puntano tutti e due verso il centro, in basso la normale punta in su e il peso in giù.', arco(c[0], c[1], r, 0, 360, C.mu, 0, 3) + P(c[0], c[1] - r + 9, 8, C.tx) + F(c[0] - 5, c[1] - r + 12, c[0] - 5, c[1] - r + 50, C.p) + F(c[0] + 5, c[1] - r + 12, c[0] + 5, c[1] - r + 40, C.d) + P(c[0], c[1] + r - 9, 8, C.tx) + F(c[0], c[1] + r - 12, c[0], c[1] + r - 80, C.p) + F(c[0], c[1] + r - 4, c[0], c[1] + r + 26, C.d) + s(102, 82, 'N', { c: C.p, b: 1, a: 'end' }) + s(134, 76, 'mg', { c: C.d, b: 1 }) + s(130, 142, 'N', { c: C.p, b: 1 }) + s(130, 226, 'mg', { c: C.d, b: 1 }) + s(216, 56, 'in cima:', { b: 1, g: 13 }) + s(216, 74, 'si aiutano', { g: 13 }) + s(216, 176, 'in basso:', { b: 1, g: 13 }) + s(216, 194, 'N deve vincere', { g: 13 }));
}
function figVagone() {
 var q = 20 * R, l = 74, w = 48, f = function (t, app, alt) { var x = 104, y = 44, X = x - l * Math.sin(q), Y = y + l * Math.cos(q); return T.svg(190, 200, alt, s(95, 18, t, { a: 'middle', b: 1 }) + T.riq(16, 40, 158, 126, { c: C.mu }) + L(x, y, x, 100, C.mu, 1) + L(x, y, X, Y, C.tx) + F(X, Y, X + w * Math.tan(q), Y - w, C.p) + F(X, Y, X, Y + w, C.tx) + (app ? F(X, Y, X - w * Math.tan(q) * 1.9, Y, C.s) + s(20, Y - 8, '−mA', { c: C.s, b: 1 }) : F(118, 150, 158, 150, C.d) + s(132, 142, 'A', { c: C.d, b: 1 })) + P(X, Y, 7, C.tx) + s(X, Y - 26, 'T', { c: C.p, b: 1, a: 'end' }) + s(X + 8, Y + 44, 'mg', {}) + s(95, 188, app ? 'pallina ferma: somma zero' : 'pallina accelera con A', { a: 'middle', g: 13 })); };
 return [f('da terra', 0, 'Da terra: sulla pallina agiscono solo tensione e peso, e la loro somma la fa accelerare con il vagone.'), f('dal vagone', 1, 'Dal vagone: si aggiunge la forza apparente meno m A, e la somma delle tre è zero.')];
}
function figCoriolis() {
 var f = function (t, gira, alt) { var c = [95, 112], r = 74, w = 1.5; return T.svg(190, 215, alt, s(95, 18, t, { a: 'middle', b: 1 }) + arco(c[0], c[1], r, 0, 360, C.mu) + P(c[0], c[1], 3, C.tx) + via(function (u) { var a = gira ? -w * u : 0; return [c[0] + r * u * Math.cos(a), c[1] - r * u * Math.sin(a)]; }, 0, 1, C.d) + (gira ? P(c[0] + r * Math.cos(w), c[1] + r * Math.sin(w), 6, C.d) + s(95, 208, 'devia a destra del moto', { a: 'middle', g: 13 }) : P(c[0] + r, c[1], 6, C.d) + arco(c[0], c[1], 48, 60, 120, C.s) + F(c[0] - 22, c[1] - 43, c[0] - 28, c[1] - 38, C.s) + s(95, 54, 'ω', { c: C.s, a: 'middle', b: 1 }) + s(95, 208, 'va dritto', { a: 'middle', g: 13 }))); };
 return [f('da terra', 0, 'Disco lanciato dal centro di una giostra liscia, visto da terra: va dritto.'), f('dalla giostra', 1, 'Lo stesso disco visto da chi gira con la giostra: la traccia si incurva.')];
}
function figEulero() {
 var e = [0, 4.905, 7.3575, 8.58375, 9.196875], sg = []; for (var i = 0; i < 4; i++) sg.push([i / 2, e[i], (i + 1) / 2, e[i + 1], C.d]);
 return G({ h: 215, sx: 44, alt: 'Soluzione esatta e metodo di Eulero con passo mezzo secondo: la spezzata sta sempre sopra la curva.', x: [0, 2.3, 't (s)'], y: [0, 11.5, 'v (m/s)'], tx: [[0.5, '0,5'], [1, '1'], [1.5, '1,5'], [2, '2']], ty: [[5, '5'], [9.81, 'v_t']], curve: [{ f: function (t) { return 9.81 * (1 - Math.exp(-t)); }, da: 0, a: 2.1, c: C.p }], seg: sg.concat([[0, 9.81, 2.2, 9.81, C.mu, 1]]), punti: e.map(function (v, i) { return [i / 2, v, C.d]; }), testi: [[0.72, 7.6, 'Eulero', { c: C.d, a: 'end' }], [1.15, 5.4, 'esatta', { c: C.p }]] });
}
function figArchetto() {
 var c = [120, 165], r = 118, a = 55 * R, X = c[0] + r * Math.cos(a), Y = c[1] - r * Math.sin(a);
 return T.svg(330, 200, 'Semianello di filo: si divide in trattini di angolo d theta; il centro di massa è sull’asse, a quota 0,64 R, dove non c’è materiale.', L(4, 165, 262, 165, C.mu) + L(120, 175, 120, 24, C.mu, 1) + arco(c[0], c[1], r, 0, 180, C.tx, 0, 4) + arco(c[0], c[1], r, 50, 60, C.d, 0, 7) + L(c[0], c[1], X, Y, C.d, 1) + arco(c[0], c[1], 30, 0, 55, C.s) + s(154, 152, 'θ', { c: C.s }) + s(X + 20, Y - 2, 'dm = λR dθ', { c: C.d }) + s(X + 24, Y + 18, 'alto y = R sin θ', { c: C.d, g: 13 }) + P(120, 165 - r * 2 / Math.PI, 6, C.ok) + s(110, 165 - r * 2 / Math.PI + 5, 'CM', { c: C.ok, b: 1, a: 'end' }));
}
function figForo() {
 return T.svg(330, 180, 'Disco di raggio R con un foro di raggio R mezzi: il centro di massa si sposta dalla parte opposta al foro.', arco(130, 90, 78, 0, 360, C.tx, 0, 3) + arco(169, 90, 39, 0, 360, C.d, 1) + P(130, 90, 3, C.tx) + s(124, 78, 'O', { g: 13, a: 'end' }) + P(117, 90, 6, C.ok) + s(108, 95, 'CM', { c: C.ok, b: 1, a: 'end' }) + s(169, 95, 'foro', { a: 'middle', c: C.d }) + s(222, 60, 'pieno: +σπR²', { g: 13 }) + s(222, 84, 'foro: −σπR²/4', { g: 13, c: C.d }));
}

SITO.teoria('fisica', 'b4', {
'c5': { filo: 'Le leggi sono sempre le tre di prima. Qui aggiungi l’<b>attrito</b>, che è una forza furba perché prima si adatta e poi no, e impari a usare la seconda legge quando il corpo <b>gira</b> o quando sei tu che osservi a essere <b>accelerato</b>. Segue le lezioni (libro, p. 97–125).' },

'c5-1': { domanda: 'Spingi un armadio con 60 N e non si muove. Quanto vale l’attrito?', pezzi: [
 ['p', '60 N. Non μN: proprio 60. Se fosse di più, l’armadio partirebbe verso di te. L’attrito statico <b>risponde</b> alla spinta, finché ce la fa.'],
 ['h', 'Due regimi, due regole'],
 ['f', 'fermo: |' + V('f') + '<sub>s</sub>| ≤ μ_s N<br>striscia: f_d = μ_d N', [['statico', 'è un’<b>incognita</b>: esce dall’equilibrio; μ_s N è solo il massimo'], ['dinamico', 'ha una formula; è opposto alla velocità <b>rispetto alla superficie</b>'], ['di solito', 'μ_d &lt; μ_s; niente unità, niente area di contatto']]],
 ['fig', figAttrito(), 'Cassa da 20 kg con μ_s = 0,5 e μ_d = 0,3. Finché resta ferma l’attrito copia la spinta; appena parte, cala di colpo.'],
 ['p', 'Sono leggi <b>sperimentali</b>, non principi: funzionano bene per superfici asciutte e rigide, meno per la gomma calda di un’auto da corsa (libro, p. 101).'],
 ['h', 'La procedura: ipotizza e controlla'],
 ['ul', ['Supponi che sia fermo e calcola l’attrito che <b>servirebbe</b>.', 'Calcola N (di nuovo: non è sempre mg) e poi il massimo μ_s N.', 'Serve meno del massimo? Resta fermo, e l’attrito è quello che serve.', 'Serve di più? Si muove: butta il conto e rifallo con μ_d N.']],
 ['es', 'la cassa (numeri inventati)', 'Cassa da 20 kg, μ_s = 0,5 e μ_d = 0,3. Che cosa succede con una spinta di 60 N? E con 120 N?', [
  'N = 20 · 9,81 = 196,2 N. Massimo statico: 0,5 · 196,2 = 98,1 N.',
  'Con 60 N: ne servono 60, meno di 98. Ferma, attrito 60 N.',
  'Con 120 N: troppi. Striscia, attrito 0,3 · 196,2 = 58,9 N.',
  'a = (120 − 58,86)/20 = 3,06 m/s².'],
  '60 N e ferma; poi 3,06 m/s².'],
 ['h', 'Piano inclinato'],
 ['p', 'N = mg cos θ. Per stare fermo serve f_s = mg sin θ. Quindi resta fermo se mg sin θ ≤ μ_s mg cos θ:'],
 ['f', 'tan θ_{max} = μ_s', [['massa', 'sparisce: pesa di più ma è anche premuto di più'], ['misura', 'alzi il piano piano piano finché parte: leggi l’angolo, hai μ_s']]],
 ['p', 'Quando si muove, il verso dell’attrito dipende da dove va:'],
 ['fig', figSaliScendi(), 'Il peso tira sempre in giù. L’attrito cambia verso con la velocità: in salita aiuta il peso a frenare, in discesa lo contrasta.'],
 ['f', 'sale: |a| = g (sin θ + μ_d cos θ)<br>scende: a = g (sin θ − μ_d cos θ)', [['quindi', 'la salita è più breve in tempo della discesa, sullo stesso tratto']]],
 ['es', 'andata e ritorno (numeri inventati)', 'Piano a 35°, μ_s = 0,5, μ_d = 0,3. Lanci un blocco in su a 6 m/s. Quanto sale? Torna giù? Con che velocità?', [
  'Salita: 9,81 · (0,5736 + 0,3 · 0,8192) = 8,04 m/s². Strada: 6²/(2 · 8,037) = 2,24 m.',
  'In cima si ferma: riparte? tan 35° = 0,70, più di 0,5. Sì.',
  'Discesa: 9,81 · (0,5736 − 0,3 · 0,8192) = 3,22 m/s².',
  'v = √(2 · 3,216 · 2,24) = 3,8 m/s.'],
  'Sale 2,24 m e torna a 3,8 m/s, più piano di come era partito.'],
 ['p', 'Sul rapporto fra i due tempi il libro fa tutto il ragionamento (p. 109–113): vale la pena leggerlo <b>dopo</b> aver provato la scheda.'],
 ['err', 'Scrivere f = μ_s N per un corpo fermo. Prova: cassa ferma su un piano orizzontale, nessuno la spinge. Con quella formula l’attrito sarebbe 98 N: in che direzione? L’altro errore è scrivere ' + V('f') + ' = μ' + V('N') + ' con i vettori: sono perpendicolari, l’uguaglianza è fra i moduli.'],
 ['ricorda', ['Le due leggi, con ≤ e =.', 'La procedura «suppongo fermo».', 'L’angolo limite, ricavato.', 'Accelerazione in salita e in discesa e perché è diversa.', 'Rispetto a che cosa si misura la velocità nell’attrito dinamico.']],
 ['prova', [
  ['Un blocco scende a velocità costante su un piano a 20°. Che cosa sai?', 'μ_d = tan 20° = 0,364. Velocità costante, quindi mg sin θ = μ_d mg cos θ. Di μ_s non sai niente.'],
  ['Lo stesso blocco invece è fermo a 20°. Che cosa sai?', 'Solo che μ_s è almeno 0,364.'],
  ['L’attrito fa sempre rallentare?', 'No. È l’attrito statico sotto le scarpe che ti fa camminare: la suola spinge il terreno indietro, il terreno spinge te avanti.']]]
] },

'c5-2': { domanda: 'Tiri il tappeto con sopra una scatola. Che cosa la fa partire in avanti?', pezzi: [
 ['p', 'L’attrito. È l’unica forza orizzontale sulla scatola. Se tiri piano la scatola segue; se dai uno strappo l’attrito non basta più e il tappeto le scappa da sotto. Tutto il problema è trovare <b>quando</b> non basta più.'],
 ['h', 'Verso dell’attrito fra due corpi'],
 ['p', 'Chiediti: senza attrito, da che parte scivolerebbe questo corpo <b>rispetto all’altro</b>? L’attrito va dalla parte opposta. Sull’altro corpo, per la terza legge, lo stesso modulo al contrario.'],
 ['fig', figSovrapposti(), 'L’attrito trascina in avanti il corpo che non tiri e trattiene quello che tiri.'],
 ['h', 'Il metodo in tre mosse'],
 ['ul', ['<b>Insieme</b>: supponi che vadano uniti. Un corpo solo, a = F/(M + m).', '<b>Attrito che serve</b>: guarda il corpo che si muove <b>solo grazie all’attrito</b>. f = massa sua · a.', '<b>Confronto</b> con μ_s N. Se basta, finito. Se no, separi i corpi: due accelerazioni diverse e attrito μ_d N.']],
 ['es', 'tirare sotto o sopra (numeri inventati)', 'Sotto M = 4 kg su piano liscio, sopra m = 2 kg. Fra i due μ_s = 0,4 e μ_d = 0,3. Fino a che forza vanno insieme? E con 30 N sotto?', [
  'Attrito massimo fra i due: 0,4 · 2 · 9,81 = 7,85 N.',
  '<b>Tiri sotto</b>: l’attrito deve muovere i 2 kg. a_{max} = 7,848/2 = 3,92 m/s²; F_{max} = 6 · 3,924 = 23,5 N.',
  '<b>Tiri sopra</b>: l’attrito deve muovere i 4 kg. a_{max} = 7,848/4 = 1,96 m/s²; F_{max} = 6 · 1,962 = 11,8 N.',
  'Con 30 N sotto strisciano. Sopra: a = 0,3 · 9,81 = 2,94 m/s². Sotto: (30 − 5,886)/4 = 6,03 m/s².'],
  '23,5 N tirando sotto, 11,8 N tirando sopra. Poi 2,94 e 6,03: la scatola resta indietro ma va comunque avanti.'],
 ['p', 'Se c’è attrito anche con il pavimento, la normale là sotto porta <b>tutti e due</b> i pesi: (M + m)g. Fra i due corpi solo quello di sopra: mg. Confondere le due normali è l’errore più comune di questi esercizi.'],
 ['h', 'Il cuneo che scappa'],
 ['p', 'Un blocco su una rampa che può scivolare. Mentre il blocco scende, spinge la rampa indietro. La strada che fa nel laboratorio <b>non</b> è inclinata come la rampa: conta solo che la segua rispetto a lei (libro, p. 117).'],
 ['fig', figCuneo(), 'Due corpi, una sola forza fra loro: la normale N, uguale e opposta. A è del cuneo, a è del blocco visto dal cuneo.'],
 ['passi', 'Tutto liscio, visto dal cuneo', [['N sin α = MA', 'il cuneo: solo la normale ha una parte orizzontale'], ['mg sin α + mA cos α = ma', 'blocco lungo la rampa, con la forza apparente −m' + V('A') + ' (pagina 5)'], ['N + mA sin α = mg cos α', 'blocco perpendicolare alla rampa: non si stacca'], ['A = ' + fr('m g sin α cos α', 'M + m sin²α'), 'ricavi N dalla prima e sostituisci'], ['a = ' + fr('(M + m) g sin α', 'M + m sin²α'), 'e poi la seconda']]],
 ['es', 'quanto cambia (numeri inventati)', 'M = 4 kg, m = 2 kg, α = 30°. A, a e N?', [
  'Denominatore: 4 + 2 · 0,25 = 4,5.',
  'A = 2 · 9,81 · 0,5 · 0,8660/4,5 = 1,89 m/s².',
  'a = 6 · 9,81 · 0,5/4,5 = 6,54 m/s², contro 4,91 della rampa ferma.',
  'N = MA/sin α = 4 · 1,888/0,5 = 15,1 N, meno di mg cos α = 17,0 N.'],
  'La rampa che cede ti fa premere meno e scendere più in fretta (rispetto a lei).'],
 ['p', 'Casi limite: cuneo pesantissimo, A → 0 e a → g sin α. Blocco pesantissimo: il cuneo schizza via e il blocco cade quasi in verticale. Se la formula li rispetta, i segni sono giusti.'],
 ['h', 'Funi che strisciano'],
 ['p', 'Se una fune striscia attorno a un palo fermo la tensione <b>non</b> è più uguale ai due capi. Il metodo: isola un pezzetto che copre un angolo dφ. Le due tensioni, un po’ inclinate, lo premono sul palo con dN = T dφ. Da lì l’attrito dà la differenza di tensione dT = μ dN. Il resto è un’equazione a variabili separabili: è l’esercizio 10 della scheda, e te lo lascio.'],
 ['err', 'Usare μ_s N come attrito mentre i due corpi vanno insieme. Lì l’attrito è quello che serve, di solito meno. μ_s N si mette solo nella condizione limite.'],
 ['idea', 'In ogni problema con più superfici, scrivi accanto a ciascuna: chi preme, quanto vale N, striscia o no. Tre domande, e metà esercizio è fatto.'],
 ['ricorda', ['Come si decide il verso dell’attrito fra due corpi.', 'Le tre mosse: insieme, attrito che serve, confronto.', 'Perché tirare sopra o sotto dà limiti diversi.', 'Le tre equazioni del cuneo e i due casi limite.', 'Perché attorno a un palo la tensione cambia.']],
 ['prova', [
  ['La scatola sul pianale di un camion. Il camion accelera a 3 m/s². Che μ_s serve?', 'Almeno 3/9,81 = 0,31. L’attrito è l’unica forza che la fa accelerare.'],
  ['La stessa scatola, ma pesa il doppio. Serve più attrito?', 'Serve una forza doppia, e la normale è doppia: μ_s minimo uguale.'],
  ['Due corpi sovrapposti strisciano. L’attrito sul corpo sotto dipende dalla sua massa?', 'No, da quella di sopra: è lei che preme sulla superficie di contatto.']]]
] },

'c5-3': { domanda: 'Un paracadutista in caduta libera arriva a circa 200 all’ora e non va più veloce. Perché, se la gravità continua a tirarlo?', pezzi: [
 ['p', 'Perché l’aria frena sempre di più man mano che acceleri. A un certo punto frena esattamente quanto il peso: somma zero, velocità costante. È la <b>velocità limite</b>.'],
 ['h', 'Due modelli'],
 ['tab', ['', 'Lineare', 'Quadratica'], [['forza', 'bv', 'Kv², con K = ½ c ρ S'], ['quando', 'piccolo e lento, fluido viscoso', 'grande e veloce, in aria'], ['velocità limite', 'v_t = mg/b', 'v_t = √(mg/K)']]],
 ['p', 'ρ è la densità del fluido, S la sezione che vede arrivare l’aria, c un numero che dipende dalla forma. La velocità limite <b>non richiede di integrare</b>: metti la somma delle forze a zero.'],
 ['h', 'Caduta con resistenza lineare'],
 ['passi', 'Da fermo, asse y verso il basso', [['m ' + fr('dv', 'dt') + ' = mg − bv', 'seconda legge: il freno è contro la velocità'], [fr('dv', 'dt') + ' = ' + fr('v_t − v', 'τ'), 'raccogli b/m, con v_t = mg/b e τ = m/b'], [intg('0', 'v') + fr('dv′', 'v_t − v′') + ' = ' + fr('t', 'τ'), 'separi e integri'], ['−ln(1 − v/v_t) = t/τ', 'occhio al meno: la derivata di v_t − v è −1'], ['v = v_t (1 − e<sup>−t/τ</sup>)', 'inverti']]],
 ['p', 'Integri ancora e trovi y = v_t [t − τ(1 − e<sup>−t/τ</sup>)]. Dopo qualche τ la parentesi diventa t − τ: moto uniforme, in ritardo di v_t τ su chi fosse partito già a v_t.'],
 ['p', 'Dopo un τ sei al 63% della velocità limite, dopo 3τ al 95%. E τ = v_t/g: è il tempo che ci avresti messo <b>senza aria</b> per arrivare a v_t.'],
 ['es', 'pallina nell’olio (numeri inventati)', 'm = 10 g, b = 0,10 kg/s, parte da ferma. v_t, τ, velocità dopo 0,1 s e strada in 0,5 s? (niente spinta di Archimede)', [
  'v_t = 0,010 · 9,81/0,10 = 0,981 m/s; τ = 0,010/0,10 = 0,1 s.',
  'v = 0,981 · 0,6321 = 0,62 m/s.',
  'y = 0,981 · (0,5 − 0,1 · 0,9933) = 0,393 m.'],
  'In mezzo secondo ha già passato quasi tutto il tempo a velocità costante.'],
 ['h', 'Caduta con resistenza quadratica'],
 ['passi', 'Da fermo', [['m ' + fr('dv', 'dt') + ' = mg − Kv²', ''], [fr('dv', 'dt') + ' = g (1 − v²/v_t²)', 'raccogli mg'], [intg('0', 'v') + fr('dv′', '1 − v′²/v_t²') + ' = gt', 'separi'], [fr('v_t', '2') + ' ln ' + fr('v_t + v', 'v_t − v') + ' = gt', 'frazioni parziali: 1 − u² = (1 − u)(1 + u)'], ['v = v_t tanh(gt/v_t)', 'risolvi per v: tanh è solo il nome di quella combinazione di esponenziali']].map(function (q) { return [q[0], q[1] || 'il segno meno vale mentre scende']; })],
 ['p', 'Se ti serve la <b>strada</b> invece del tempo, parti da v dv/dy = g(1 − v²/v_t²):'],
 ['f', 'v² = v_t² (1 − e<sup>−2gy/v_t²</sup>)', [['y', 'dislivello percorso da fermo'], ['aria sottile', 'per y piccolo torna v² = 2gy: buon controllo']]],
 ['fig', figLimite(), 'Stessa partenza (pendenza g) e stesso arrivo. La quadratica ci arriva prima, perché all’inizio frena pochissimo.'],
 ['es', 'il paracadute (numeri inventati)', '80 kg. In caduta c = 1,0 e S = 0,7 m²; con la vela aperta c = 1,4 e S = 30 m². ρ = 1,2 kg/m³. Le due velocità limite? E v dopo 4,4 s?', [
  'Peso: 80 · 9,81 = 784,8 N.',
  'Chiuso: K = 0,5 · 1,0 · 1,2 · 0,7 = 0,42; v_t = √(784,8/0,42) = 43,2 m/s.',
  'Aperto: K = 0,5 · 1,4 · 1,2 · 30 = 25,2; v_t = √(784,8/25,2) = 5,58 m/s.',
  'τ = 43,2/9,81 = 4,4 s: tanh 1 = 0,7616, quindi v = 43,2 · 0,7616 = 32,9 m/s.'],
  '156 km/h chiuso, 20 aperto. Se la vela si aprisse di colpo a 43 m/s frenerebbe con 60 volte il peso: per questo si apre piano.'],
 ['h', 'Se si muove anche di lato'],
 ['p', 'Con −b' + V('v') + ' gli assi restano indipendenti: scrivi due equazioni separate, una per v_x e una per v_y. Con la quadratica no: la forza è −K|' + V('v') + '|' + V('v') + ', e in |' + V('v') + '| ci sono tutte e due le componenti. A mano di solito non si fa: Eulero (pagina 6).'],
 ['err', 'Usare la formula pronta quando il corpo non parte da fermo, o quando sta salendo. Vale con v = 0 a t = 0. Se cambia la partenza, cambia l’estremo dell’integrale; se sale, cambia il segno davanti al freno. Scrivi sempre prima l’equazione.'],
 ['ricorda', ['Velocità limite nei due modelli, senza integrare.', 'v(t) lineare ricavata, con τ.', 'Che cosa cambia nell’integrale quadratico.', 'v in funzione della strada.', 'Perché con −bv gli assi si separano e con Kv² no.']],
 ['prova', [
  ['Lanci una pallina verso il basso più veloce di v_t. Che cosa fa?', 'Rallenta fino a v_t: il freno è più forte del peso.'],
  ['Due sfere uguali di fuori, una piena e una vuota. Chi arriva prima, in aria?', 'La piena: il freno è lo stesso ma il peso è maggiore. v_t cresce come √m.'],
  ['Quanto vale l’accelerazione quando v = v_t/2, nel caso quadratico?', 'g(1 − ¼) = ¾ g. Nel lineare sarebbe ½ g.']]]
] },

'c5-4': { domanda: 'In curva ti senti spingere verso lo sportello. C’è davvero una forza che ti spinge in fuori?', pezzi: [
 ['p', 'No. Tu andresti dritto, è lo sportello che ti viene addosso e ti spinge <b>in dentro</b>. Per girare serve una forza verso il centro: se manca, si esce per la tangente.'],
 ['h', 'La seconda legge su un cerchio'],
 ['f', 'verso il centro: ΣF = m ' + fr('v²', 'r') + ' = mω²r<br>lungo la tangente: ΣF = m ' + fr('dv', 'dt'), [['v = ωr', 'velocità, tutta tangente'], ['tangente', 'zero se il moto è uniforme; altrimenti cambia la rapidità']]],
 ['idea', '«Forza centripeta» non è una forza nuova: è il <b>nome del totale</b> verso il centro. Nel corpo libero metti tensione, normale, attrito, peso. Mai la centripeta. Poi scrivi che la loro somma verso il centro vale mv²/r.'],
 ['p', 'La ricetta: corpo libero, un asse <b>verso il centro del cerchio</b> (non lungo il piano inclinato), l’altro perpendicolare. L’accelerazione sta tutta sul primo.'],
 ['h', 'Le curve'],
 ['fig', figCurve(), 'Auto viste da dietro. Nel primo disegno gira grazie all’attrito, nel secondo basta la normale inclinata.'],
 ['tab', ['Curva', 'Chi fa da centripeta', 'Risultato'], [['piana', 'attrito <b>statico</b>', 'v_{max} = √(μ_s g r)'], ['sopraelevata liscia', 'N sin θ', 'tan θ = v²/(rg)']]],
 ['p', 'Statico, anche se l’auto corre: la gomma che rotola non striscia. Se blocchi le ruote diventa dinamico, più piccolo, e non sterzi più. Nella sopraelevata scrivi N cos θ = mg in verticale: N è <b>più grande</b> di mg. Sul piano inclinato fermo era mg cos θ, più piccola. Stesso disegno, accelerazione diversa.'],
 ['es', 'la stessa curva (numeri inventati)', 'Raggio 50 m. Velocità massima in piano con μ_s = 0,8, e sul bagnato con 0,4? Che inclinazione serve per farla a 15 m/s senza attrito?', [
  'Asciutto: √(0,8 · 9,81 · 50) = 19,8 m/s, circa 71 km/h.',
  'Bagnato: √(0,4 · 9,81 · 50) = 14 m/s, circa 50 km/h.',
  'tan θ = 15²/(50 · 9,81) = 0,459.'],
  '71 e 50 km/h; 24,6°. Metà attrito non vuol dire metà velocità: c’è la radice.'],
 ['p', 'Con sopraelevazione <b>e</b> attrito ci sono due velocità limite: troppo piano scivoli verso l’interno, troppo forte verso l’esterno. Cambia il verso dell’attrito, e le equazioni restano quelle. È una delle domande aperte: provala.'],
 ['h', 'Pendolo conico'],
 ['fig', figConico(), 'Il raggio del cerchio è L sin θ, non L. La somma di tensione e peso è orizzontale.'],
 ['passi', 'Velocità angolare', [['T cos θ = mg', 'in verticale non accelera'], ['T sin θ = mω² L sin θ', 'verso il centro, con r = L sin θ'], ['T = mω²L', 'semplifichi sin θ (non è zero se gira aperto)'], ['ω² = ' + fr('g', 'L cos θ'), 'dividi: la massa sparisce']]],
 ['p', 'Con L = 1 m e θ = 30°: ω² = 9,81/0,8660 = 11,3, ω = 3,37 rad/s, un giro in 1,87 s. Più gira forte più si apre, ma a 90° servirebbe ω infinita. E sotto ω² = g/L non si apre proprio.'],
 ['h', 'Cerchio verticale'],
 ['fig', figGiro(), 'In cima peso e normale puntano tutti e due al centro. In basso la normale deve reggere il peso e anche farti curvare.'],
 ['f', 'in cima: N + mg = m ' + fr('v²', 'r') + '<br>in basso: N − mg = m ' + fr('v²', 'r'), [['minimo in cima', 'N = 0, quindi v_{min} = √(gr)'], ['non è', 'v = 0: a velocità zero sei già caduto da un pezzo']]],
 ['p', 'Con r = 2 m, v_{min} = √(9,81 · 2) = 4,43 m/s. La velocità cambia lungo il giro, perché il peso ha una parte tangente: per legare v in cima e v in basso serve l’energia, nel Blocco 5.'],
 ['p', 'Lo stesso schema serve per l’imbuto che gira e per l’elastico sulla ruota: per quest’ultimo si isola un archetto e si sommano le due tensioni ai capi, verso il centro (libro, p. 123).'],
 ['err', 'Disegnare mv²/r come forza e poi scrivere anche ma = mv²/r: la conti due volte. Oppure usare L come raggio nel pendolo conico.'],
 ['ricorda', ['Le due equazioni, centrale e tangente.', 'Che cos’è la forza centripeta.', 'Curva piana e sopraelevata, ricavate.', 'Pendolo conico con il raggio giusto.', 'In cima al giro: equazione e velocità minima.']],
 ['prova', [
  ['Sali su un dosso rotondo in auto. In cima N è più grande o più piccola di mg?', 'Più piccola: il centro è sotto, mg − N = mv²/r. Se v = √(gr) ti stacchi.'],
  ['Perché nel giro della morte in cima non cadi se vai forte?', 'Stai già «cadendo»: il peso ti accelera verso il basso. Ma quell’accelerazione è appena quella che serve per seguire il cerchio.'],
  ['Un satellite in orbita: chi fa da centripeta?', 'Solo la gravità. Per questo dentro si galleggia: niente normale.']]]
] },

'c5-5': { domanda: 'Il treno accelera e la maniglia appesa si inclina all’indietro. Chi la tira?', pezzi: [
 ['p', 'Visto da terra nessuno: è il filo che si inclina per tirarla in avanti insieme al treno. Visto da dentro, invece, la maniglia è ferma e inclinata, e per far tornare i conti ti serve una forza in più. Quella forza <b>non ha un autore</b>: la metti tu perché hai scelto di osservare da un posto che accelera.'],
 ['h', 'Riferimento che accelera senza ruotare'],
 ['passi', 'Da dove viene', [[V('a') + ' = ' + V('A') + ' + ' + V('a') + '<sub>rel</sub>', 'moto relativo: da terra = del riferimento + rispetto a lui'], [SF + ' = m' + V('A') + ' + m' + V('a') + '<sub>rel</sub>', 'seconda legge, valida da terra'], [SF + ' − m' + V('A') + ' = m' + V('a') + '<sub>rel</sub>', 'sposti un termine: sembra una forza']]],
 ['f', V('F') + '<sub>app</sub> = −m' + V('A'), [[V('A'), 'accelerazione del riferimento vista da terra'], ['sempre', 'proporzionale alla massa, come il peso, e senza reazione']]],
 ['fig', figVagone(), 'Lo stesso filo, due racconti. Nel primo due forze e un’accelerazione, nel secondo tre forze e la pallina ferma.'],
 ['es', 'la maniglia (numeri inventati)', 'Il treno accelera a 3 m/s². Di quanto si inclina una maniglia da 0,5 kg? Tensione?', [
  'Da terra: T sin θ = mA, T cos θ = mg. Dal treno: le stesse, con mA spostato.',
  'tan θ = 3/9,81 = 0,306.',
  'T = 0,5 · √(3² + 9,81²) = 5,13 N.'],
  '17° e 5,13 N. La massa non conta per l’angolo.'],
 ['idea', 'Trucco comodo: dentro il treno puoi usare una <b>gravità efficace</b> ' + V('g') + '′ = ' + V('g') + ' − ' + V('A') + ', più grande e inclinata. Il filo a piombo, il pelo dell’acqua in un bicchiere, un piano: tutto si orienta con ' + V('g') + '′.'],
 ['h', 'Riferimento che ruota: la centrifuga'],
 ['p', 'Sei su una giostra che gira a ω costante e un oggetto è fermo rispetto a te. Da terra accelera verso il centro. Per te è fermo, quindi aggiungi una forza verso l’esterno:'],
 ['f', 'F_{cf} = mω²r, verso l’esterno', [['r', 'distanza dall’<b>asse</b>, non da un centro qualsiasi'], ['basta lei', 'se ω è costante e il corpo è fermo sulla giostra']]],
 ['p', 'Su una giostra con ω = 2 rad/s, a 3 m dall’asse, vale 2² · 3 = 12 m/s² per ogni chilo: più del peso. All’equatore, per la rotazione della Terra, è 0,034: lo 0,35% di g.'],
 ['p', 'Per gli equilibri di un corpo su una guida che gira questo è il riferimento giusto: diventa un problema di <b>statica</b>, con una forza in più. Scrivi la somma lungo la guida, la metti a zero e trovi gli angoli. Per la stabilità sposti un po’ il corpo e guardi se la somma lo riporta indietro.'],
 ['h', 'Se si muove sulla giostra: Coriolis'],
 ['f', V('F') + '<sub>Cor</sub> = −2m ' + V('ω') + ' × ' + V('v') + '<sub>rel</sub>', [[V('v') + '<sub>rel</sub>', 'velocità misurata sulla giostra'], ['direzione', 'perpendicolare a ' + V('v') + '<sub>rel</sub>: devia, non accelera e non frena'], ['ω antiorario', 'visto dall’alto, devia verso la destra di chi si muove']]],
 ['fig', figCoriolis(), 'Un disco lanciato dal centro, senza attrito. Da terra va dritto. Chi gira con la giostra lo vede curvare.'],
 ['p', 'Con ω = 2 rad/s e 1 m/s il modulo è 2 · 2 · 1 = 4 m/s² per chilo. Sulla Terra ω è 7,3 · 10⁻⁵: si sente solo su tempi lunghi e distanze grandi, come nei cicloni o in un fiume. Alle nostre latitudini conta la parte verticale di ω, cioè ω sin(latitudine).'],
 ['p', 'Se ω <b>cambia</b> nel tempo c’è un terzo termine, −m dω/dt × ' + V('r') + ' (di Eulero). Il libro lo cita a p. 103: nei problemi di solito ω è costante e sparisce.'],
 ['h', 'Da terra o da dentro?'],
 ['tab', ['', 'Da terra', 'Da dentro'], [['forze', 'solo quelle vere', 'vere + apparenti'], ['accelerazione', 'anche mv²/r', 'solo quella relativa'], ['conviene se', 'hai dubbi', 'il corpo è fermo o si muove semplice lì dentro']]],
 ['err', 'Mescolare: disegnare la centrifuga <b>e</b> scrivere = mv²/r. O sei da terra, e c’è l’accelerazione, o sei dentro, e c’è la forza apparente. Scrivi in cima al foglio da dove guardi.'],
 ['ricorda', ['Da dove esce −m' + V('A') + '.', 'Il pendolo nel vagone, dai due riferimenti.', 'Centrifuga: formula e quando basta da sola.', 'Coriolis: quando compare e in che direzione.', 'Perché le forze apparenti non hanno reazione.']],
 ['prova', [
  ['Il palloncino di elio in un’auto che accelera: dove va?', 'In avanti. L’aria va indietro e lui sale contro ' + V('g') + '′, che è inclinata all’indietro.'],
  ['Ascensore in caduta libera: gravità efficace?', 'Zero: ' + V('A') + ' = ' + V('g') + '. Dentro tutto galleggia.'],
  ['Sei fermo sulla giostra. C’è Coriolis?', 'No, ' + V('v') + '<sub>rel</sub> = 0. Appena cammini, sì.']]]
] },

'c5-6': { domanda: 'L’equazione del moto non si riesce a integrare. Ti arrendi?', pezzi: [
 ['p', 'No: vai a passettini. In un tempo molto corto la forza quasi non cambia, quindi fai finta che sia costante, calcoli dove arrivi, ricalcoli la forza lì e ripeti. È quello che fa un computer quando simula qualunque cosa.'],
 ['h', 'La regola'],
 ['f', 'v_{n+1} = v_n + ' + fr('F(x_n, v_n)', 'm') + ' Δt<br>x_{n+1} = x_n + v_n Δt', [['Δt', 'passo, scelto da te'], ['attenzione', 'a destra tutto si calcola nel punto <b>vecchio</b>']]],
 ['p', 'Viene dalla definizione di derivata: se Δt è piccolo, v(t + Δt) ≈ v(t) + (dv/dt) Δt. Geometricamente segui la <b>tangente</b> per un pezzetto, poi prendi la tangente nuova.'],
 ['h', 'Un caso che sai già, per controllare'],
 ['es', 'caduta con resistenza lineare (numeri inventati)', 'dv/dt = 9,81 − v (cioè τ = 1 s, v_t = 9,81 m/s), da fermo. Fai quattro passi da 0,5 s.', [
  'v₁ = 0 + 9,81 · 0,5 = 4,905.',
  'v₂ = 4,905 + (9,81 − 4,905) · 0,5 = 7,358.',
  'v₃ = 7,358 + (9,81 − 7,358) · 0,5 = 8,584.',
  'v₄ = 8,584 + (9,81 − 8,584) · 0,5 = 9,197.',
  'Esatta a t = 2 s: 9,81 · (1 − 0,1353) = 8,48.'],
  '9,20 contro 8,48 m/s: l’8% in più.'],
 ['fig', figEulero(), 'La spezzata sta sempre sopra. Ogni passo usa l’accelerazione di inizio passo, che qui è la più grande.'],
 ['p', 'Da che parte sbaglia si capisce prima dei conti: se la curva piega verso il basso, la tangente le sta sopra ed Eulero esagera. Se piega verso l’alto, resta sotto.'],
 ['p', 'Per la posizione: x₁ = 0, x₂ = 4,905 · 0,5 = 2,45, e così via. Al primo passo non ti muovi, perché usi v₀ = 0. Sembra strano, ma è la regola.'],
 ['h', 'Quanto sbaglia'],
 ['tab', ['Δt', 'v a 2 s', 'Errore'], [['0,5', '9,20', '0,71'], ['0,25', '8,83', '0,35'], ['0,125', '8,65', '0,17']]],
 ['p', 'Dimezzi il passo, si dimezza l’errore finale. Il motivo:'],
 ['ul', ['<b>errore locale</b>, di un passo solo: circa ½ |dv²/dt²| Δt², cioè O(Δt²). È il primo termine di Taylor che hai buttato via;', '<b>errore globale</b>, alla fine: i passi sono T/Δt, quindi in totale O(Δt).']],
 ['p', 'Il controllo pratico quando la soluzione esatta non ce l’hai: rifai tutto con Δt/2. Se il risultato si sposta poco, ti fidi.'],
 ['h', 'Non esagerare con il passo'],
 ['p', 'Se Δt è grande rispetto a τ il metodo non è solo impreciso, è assurdo. Con Δt = 3 s: v₁ = 29,4, poi v₂ = 29,43 + (9,81 − 29,43) · 3 = −29,4 m/s. La pallina nell’olio che schizza verso l’alto. Regola: Δt molto minore dei tempi tipici del problema.'],
 ['idea', 'Con Eulero non ti serve saper integrare, ti serve saper scrivere le <b>forze</b>. Aria quadratica in due dimensioni, massa che cambia, molla con attrito: stessa tabella, cambia solo una colonna.'],
 ['p', 'Per farlo a mano prepara una tabella: t, x, v, F/m. Riempi una riga, poi usala per la successiva. Nel laboratorio del sito puoi vedere la stessa cosa con centinaia di passi.'],
 ['err', 'Usare v_{n+1} per calcolare x_{n+1}. Non è sbagliato in assoluto (è un altro metodo, spesso migliore), ma non è Eulero come te lo chiedono. Altro errore: dimenticare di ricalcolare la forza a ogni passo.'],
 ['ricorda', ['Le due formule, con gli indici giusti.', 'L’idea della tangente.', 'Errore locale e globale, e come si legano.', 'Come si controlla senza soluzione esatta.', 'Quando il passo è troppo grande.']],
 ['prova', [
  ['Con a costante, Eulero dà la velocità esatta?', 'Sì: la tangente coincide con la retta. La posizione invece no, perché x è una parabola.'],
  ['Un errore globale di 0,08 con Δt = 0,1. Che passo per scendere a 0,02?', 'Un quarto: Δt = 0,025. L’errore è proporzionale a Δt.'],
  ['Perché l’errore di un passo va con Δt² ma quello totale con Δt?', 'Perché per arrivare allo stesso tempo servono 1/Δt passi in più: Δt² · 1/Δt.']]]
] },

'c5-7': { domanda: 'Un tuffatore ruota, si raccoglie, si distende. Quale punto di lui fa la parabola?', pezzi: [
 ['p', 'Il <b>centro di massa</b>. Testa e piedi fanno curve complicate, ma c’è un punto che si muove come un sassolino lanciato, qualunque cosa faccia il tuffatore. Questa pagina ti dà quello che serve per la scheda; il discorso completo è nei Blocchi 5 e 6.'],
 ['h', 'Centro di massa: una media pesata'],
 ['f', V('r') + '<sub>CM</sub> = ' + fr('Σ m_i ' + V('r') + '<sub>i</sub>', 'Σ m_i'), [['pesi', 'le masse: chi pesa di più tira la media verso di sé'], ['si fa', 'una coordinata alla volta']]],
 ['p', '3 kg in x = 0 e 1 kg in x = 2 m: x_{CM} = (3 · 0 + 1 · 2)/4 = 0,5 m, vicino al più pesante. Il CM può cadere dove non c’è niente: il centro di una ciambella.'],
 ['h', 'Perché è importante'],
 ['f', SF + '<sub>esterne</sub> = m_{tot} ' + V('a') + '<sub>CM</sub>', [['interne', 'si cancellano a coppie, per la terza legge'], ['nome', 'prima equazione cardinale (libro, p. 105)']]],
 ['p', 'Il tuffatore in volo ha solo il peso: ' + V('a') + '<sub>CM</sub> = ' + V('g') + ', parabola. È anche il motivo per cui finora potevi trattare un’auto come un punto.'],
 ['h', 'Corpi continui'],
 ['p', 'La somma diventa integrale: M x_{CM} = ∫ x dm. Il lavoro vero è scrivere dm nel modo giusto.'],
 ['tab', ['Corpo', 'dm', 'Densità'], [['filo', 'λ dℓ', 'kg/m'], ['lastra', 'σ dS', 'kg/m²'], ['solido', 'ρ dV', 'kg/m³']]],
 ['ul', ['<b>Simmetria</b> prima: il CM sta su ogni asse di simmetria. Ti toglie una o due coordinate.', '<b>Affetta</b>: scegli fette i cui punti hanno <b>tutti la stessa</b> coordinata che cerchi.', '<b>Integra</b> e dividi per M. Controlla che cada fra gli estremi.']],
 ['es', 'il semianello (dal libro, p. 106)', 'Filo omogeneo piegato a semicerchio di raggio R. A che altezza sta il CM?', [
  'Simmetria: x_{CM} = 0. Trattino: dm = λR dθ, alto R sin θ; massa totale M = λπR.',
  'M y_{CM} = ' + intg('0', 'π') + 'R sin θ · λR dθ = 2λR².',
  'Dividi per λπR.'],
  'y_{CM} = 2R/π, circa 0,64 R. Fra 0 e R, più vicino alla cima: ha senso, ci sono più trattini in alto che in basso.'],
 ['fig', figArchetto(), 'Ogni trattino pesa uguale ma sta a un’altezza diversa. Il centro di massa cade nel vuoto, sull’asse.'],
 ['es', 'lamina triangolare', 'Lamina omogenea a triangolo, altezza h, base b. A che distanza dal <b>vertice</b> sta il CM?', [
  'Fette parallele alla base, a distanza y dal vertice: larghe by/h, quindi dm = σ (b y/h) dy.',
  'M = ∫ dm = σbh/2. E ∫ y dm = σ (b/h) · h³/3 = σbh²/3.',
  'Rapporto: (h²/3)/(h/2).'],
  '2h/3 dal vertice, h/3 dalla base. Per un solido a punta le fette crescono come y², quindi il CM scende ancora: quel conto è nella scheda.'],
 ['h', 'Buchi: massa negativa'],
 ['p', 'Un corpo con un foro è il corpo pieno più un pezzo di massa <b>negativa</b>. Disco di raggio R con un foro di raggio R/2 centrato in x = R/2:'],
 ['fig', figForo(), 'La massa tolta è un quarto del disco pieno. Il CM si sposta dalla parte opposta.'],
 ['p', 'x_{CM} = (M · 0 − ¼M · R/2)/(M − ¼M) = −R/6. Lo stesso trucco va bene per aggiungere: ogni pezzo conta come un punto messo nel <b>suo</b> centro di massa.'],
 ['h', 'Lavoro, in anteprima'],
 ['f', 'W = ' + V('F') + ' · Δ' + V('r') + ' = F d cos φ', [['φ', 'angolo fra forza e spostamento'], ['J', 'joule = N · m'], ['se cambia', 'W = ∫ F_x dx, area sotto il grafico']]],
 ['p', 'Conta solo la parte di forza lungo la strada. Tirando con 100 N a 30° per 5 m: 100 · 5 · 0,8660 = 433 J. La normale non fa lavoro su un piano fermo, il peso in salita fa −mgh, l’attrito dinamico fa −μ_d N d. Se vai piano a velocità costante, il lavoro del motore è quello che pareggia tutti gli altri.'],
 ['err', 'Fare la media delle posizioni senza le masse. Oppure, nel triangolo, prendere tutte le fette uguali: verrebbe h/2, che è il CM di un rettangolo.'],
 ['ricorda', ['La definizione, discreta e continua.', 'L’equazione con le sole forze esterne e perché le interne spariscono.', 'Le tre mosse: simmetria, fette, integrale.', 'Il trucco della massa negativa.', 'Lavoro di una forza costante, con il segno.']],
 ['prova', [
  ['Un proiettile esplode in volo. Dove va il CM dei pezzi?', 'Continua sulla stessa parabola finché nessun pezzo tocca terra: le forze dell’esplosione sono interne (senza aria).'],
  ['Una L fatta di due aste uguali lunghe d, unite in un angolo. CM?', 'Ogni asta conta come un punto a metà: (d/2, 0) e (0, d/2). Media: (d/4, d/4), fuori dal materiale.'],
  ['Porti una valigia in piano a velocità costante. Lavoro della mano?', 'Zero: la forza è verticale e lo spostamento orizzontale.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
