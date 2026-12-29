/* Teoria del Blocco 2 di fisica · capitolo 3 (moto in due e tre dimensioni). Fonti: lezioni del prof (libro delle lezioni, p. 47-72) per ordine,
 * simboli e taglio; appunti di Edoardo p. 8-11; Tipler cap. 3 per completare. Testi, disegni ed esempi sono scritti da capo: gli esempi con
 * "numeri inventati" non vengono dalle schede. Ogni risultato è ricalcolato in tests/teoria_fisica_b2_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; }, R = Math.PI / 180;
/* polilinea da una funzione t → [x, y] in punti del disegno */
var via = function (f, a, b, c, tr) { var Q = [], i, p; for (i = 0; i <= 60; i++) { p = f(a + (b - a) * i / 60); Q.push(p[0].toFixed(1) + ',' + p[1].toFixed(1)); } return '<polyline points="' + Q.join(' ') + '" fill="none" stroke="' + (c || C.p) + '" stroke-width="2.5"' + (tr ? ' stroke-dasharray="6 4"' : '') + '/>'; };
/* arco di centro (x, y), angoli in gradi contati in senso antiorario */
var arco = function (x, y, r, a, b, c, tr) { return via(function (q) { return [x + r * Math.cos(q * R), y - r * Math.sin(q * R)]; }, a, b, c, tr); };

function figCorda() {
 var f = function (u) { return [70 + 190 * u, 150 - 210 * u + 150 * u * u]; }, a = f(0.05), b = f(0.8);
 return T.svg(330, 200, 'Un punto percorre una curva da A a B. Le posizioni partono dall’origine O. Lo spostamento è la corda da A a B; la velocità in B è tangente alla curva.', via(f, 0, 1.05, C.p) + F(124, 186, a[0], a[1], C.mu) + F(124, 186, b[0], b[1], C.mu) + F(a[0], a[1], b[0] - 3, b[1] + 1, C.s) + F(b[0], b[1], b[0] + 74, b[1] + 12, C.d) + P(a[0], a[1], 5) + P(b[0], b[1], 5) +
  s(132, 194, 'O', {}) + s(a[0] - 18, a[1] - 4, 'A', {}) + s(b[0] - 4, b[1] - 12, 'B', {}) + s(136, 128, 'Δr', { c: C.s, b: 1 }) + s(b[0] + 62, b[1] + 32, 'v', { c: C.d, b: 1 }) + s(50, 176, 'r(t_0)', { c: C.mu, g: 13 }) + s(188, 150, 'r(t)', { c: C.mu, g: 13 }) + s(92, 52, 'arco s', { c: C.p }));
}
function figDeltaV() {
 return [T.svg(200, 190, 'Una curva a novanta gradi: la velocità all’ingresso punta a destra, all’uscita punta in alto, con la stessa lunghezza.', L(16, 150, 70, 150, C.mu) + arco(70, 80, 70, -90, 0, C.mu) + L(140, 80, 140, 20, C.mu) + F(34, 150, 94, 150, C.p) + F(140, 78, 140, 18, C.d) + s(56, 172, 'v_1', { c: C.p, b: 1 }) + s(150, 44, 'v_2', { c: C.d, b: 1 })),
  T.svg(200, 190, 'Le due velocità portate alla stessa origine: la differenza va dalla punta di v1 alla punta di v2, verso l’interno della curva.', F(60, 140, 140, 140, C.p) + F(60, 140, 60, 60, C.d) + F(140, 140, 64, 64, C.s) + s(100, 162, 'v_1', { c: C.p, b: 1 }) + s(36, 100, 'v_2', { c: C.d, b: 1 }) + s(108, 92, 'Δv', { c: C.s, b: 1 }))];
}

var pr = function (v, q, h) { return function (x) { return (h || 0) + x * Math.tan(q * R) - 9.81 * x * x / (2 * v * v * Math.pow(Math.cos(q * R), 2)); }; };
function figComponenti() {
 var X = function (x) { return 30 + x * 7.6; }, Y = function (y) { return 150 - y * 15; }, h = L(20, 150, 322, 150, C.mu) + via(function (x) { return [X(x), Y(pr(20, 30)(x))]; }, 0, 35.31, C.mu), i;
 for (i = 0; i <= 4; i++) { var t = i * 10 / 9.81 / 2, x = 17.32 * t, y = 10 * t - 4.905 * t * t, w = 10 - 9.81 * t; h += (i < 4 ? F(X(x), Y(y), X(x) + 40, Y(y), C.p) : '') + (Math.abs(w) > 1 && i < 4 ? F(X(x), Y(y), X(x), Y(y) - w * 4, C.d) : '') + P(X(x), Y(y), 4.5, C.s); }
 return T.svg(340, 180, 'Traiettoria di un proiettile con le due componenti della velocità disegnate in quattro istanti: quella orizzontale è sempre uguale, quella verticale si accorcia, sparisce in cima e poi punta in basso.', h + s(56, 168, 'v_x', { c: C.p, b: 1 }) + s(8, 108, 'v_y', { c: C.d, b: 1 }) + s(X(17.65), 42, 'in cima resta solo v_x', { a: 'middle', g: 13 }));
}
function figAngoli() {
 return G({ h: 240, alt: 'Cinque traiettorie con la stessa rapidità iniziale. 30 e 60 gradi arrivano nello stesso punto, 15 e 75 pure; 45 gradi arriva più lontano.', x: [0, 46, 'x (m)'], y: [0, 22, 'y (m)'], tx: [[20.4, '20,4'], [34.6, '35,3'], [41.4, '40,8']], ty: [[10, '10'], [20, '20']],
  curve: [[15, C.p], [75, C.p], [30, C.d], [60, C.d], [45, C.s]].map(function (q) { return { f: pr(20, q[0]), da: 0, a: 400 * Math.sin(2 * q[0] * R) / 9.81, c: q[1] }; }), punti: [[20.39, 0, C.p], [35.31, 0, C.d], [40.77, 0, C.s]], testi: [[15, 19.4, '75°', { c: C.p }], [23.4, 15.2, '60°', { c: C.d }], [33, 9.4, '45°', { c: C.s }], [17.6, 6.7, '30°', { c: C.d, a: 'middle' }], [10.2, 2.1, '15°', { c: C.p, a: 'middle' }]] });
}
function figBalcone() {
 return G({ h: 230, sx: 38, alt: 'Lancio da un balcone a 15 metri: la parabola sale a 20,1 metri, ripassa per la quota di partenza a 35,3 metri e tocca terra a 52,7.', x: [0, 60, 'x (m)'], y: [0, 26, 'y (m)'], tx: [[17.65, '17,7'], [35.3, '35,3'], [52.7, '52,7']], ty: [[15, '15'], [20.1, '20,1']], curve: [{ f: pr(20, 30, 15), da: 0, a: 52.71 }], seg: [[0, 15, 35.3, 15, C.mu, 1], [0, 20.1, 17.65, 20.1, C.mu, 1], [35.3, 0, 35.3, 15, C.mu, 1]], punti: [[17.65, 20.1, C.d], [35.3, 15, C.s], [52.71, 0, C.s]], testi: [[33, 11.4, 'qui y = y_0', { a: 'end' }]] });
}

function figPolari() {
 var x = 150, y = 170, r = 110, q = 38, a = q * R, px = x + r * Math.cos(a), py = y - r * Math.sin(a), u = 52;
 return T.svg(320, 200, 'Quarto di circonferenza con il punto P. Il versore radiale punta verso fuori lungo il raggio; il versore tangenziale è perpendicolare, nel verso degli angoli crescenti.', L(20, y, 312, y, C.mu) + L(x, 192, x, 14, C.mu) + arco(x, y, r, 0, 180, C.mu) + L(x, y, px, py, C.tx) + arco(x, y, r, 0, q, C.s) + arco(x, y, 30, 0, q, C.tx) + F(px, py, px + u * Math.cos(a), py - u * Math.sin(a), C.p) + F(px, py, px - u * Math.sin(a), py - u * Math.cos(a), C.d) + P(px, py, 5) +
  s(186, 160, 'θ', {}) + s(178, 116, 'R', {}) + s(264, 146, 's = Rθ', { c: C.s, g: 13 }) + s(px + 46, py - 34, 'ρ̂', { c: C.p, b: 1 }) + s(px - 24, py - 50, 'θ̂', { c: C.d, b: 1 }) + s(px + 9, py + 13, 'P', {}) + s(136, 186, 'O', {}));
}
function figTriangolo() {
 var x = 26, y = 140, m = 120, a = 34 * R;
 return [T.svg(190, 170, 'Due posizioni sulla circonferenza separate da un angolo Δθ, con le velocità perpendicolari ai rispettivi raggi.', arco(80, 100, 62, -20, 130, C.mu) + (function () { return [[15, C.p, 'v_1', 14, 0], [49, C.d, 'v_2', -6, -8]].map(function (q) { var b = q[0] * R, X = 80 + 62 * Math.cos(b), Y = 100 - 62 * Math.sin(b); return L(80, 100, X, Y, C.tx) + F(X, Y, X - 48 * Math.sin(b), Y - 48 * Math.cos(b), q[1]) + P(X, Y, 4.5) + s(X - 48 * Math.sin(b) + q[3], Y - 48 * Math.cos(b) + q[4], q[2], { c: q[1], b: 1 }); }).join(''); })() + s(98, 90, 'Δθ', { g: 13 }) + s(66, 114, 'O', {})),
  T.svg(190, 170, 'Le due velocità portate alla stessa origine formano un triangolo isoscele con lo stesso angolo Δθ al vertice; la base è Δv.', F(x, y, x + m, y, C.p) + F(x, y, x + m * Math.cos(a), y - m * Math.sin(a), C.d) + F(x + m, y, x + m * Math.cos(a) + 1, y - m * Math.sin(a) + 3, C.s) + arco(x, y, 34, 0, 34, C.tx) + s(66, 130, 'Δθ', { g: 13 }) + s(90, 160, 'v_1', { c: C.p, b: 1 }) + s(62, 92, 'v_2', { c: C.d, b: 1 }) + s(144, 108, 'Δv', { c: C.s, b: 1 }))];
}

function figOsculatore() {
 var x0 = 165, y0 = 60, r = 62;
 return T.svg(330, 210, 'Una curva con la gobba in alto. Nel punto P la curva è accompagnata da un cerchio tangente di raggio ρ; la normale punta verso il centro del cerchio.', arco(x0, y0 + r, r, 0, 360, C.mu, 1) + via(function (u) { var z = u - x0; return [u, y0 + z * z / (2 * r) - Math.pow(z, 4) / 1900000]; }, 40, 290, C.p) + L(x0, y0, x0, y0 + r, C.mu, 1) + F(x0, y0, x0 + 66, y0, C.d) + F(x0, y0, x0, y0 + 42, C.s) + P(x0, y0, 5) + P(x0, y0 + r, 3.5, C.mu) + s(x0 + 54, y0 - 9, 't̂', { c: C.d, b: 1 }) + s(x0 + 9, y0 + 34, 'n̂', { c: C.s, b: 1 }) + s(x0 - 14, y0 + 42, 'ρ', {}) + s(x0 - 5, y0 - 13, 'P', {}) + s(x0, y0 + r + 20, 'centro', { a: 'middle', g: 13 }) + s(282, 122, 'traiettoria', { a: 'middle', c: C.p, g: 13 }));
}
function figFreno() {
 var pez = function (at, tit, d) { var x = 74, y = 62, an = 72; return T.svg(200, 180, d, s(100, 18, tit, { a: 'middle', b: 1 }) + F(x, y, x + 100, y, C.mu) + (at ? F(x, y, x + at, y, C.d) : '') + F(x, y, x, y + an, C.s) + F(x, y, x + at, y + an, C.p) + (at ? L(x + at, y, x + at, y + an, C.mu, 1) + L(x, y + an, x + at, y + an, C.mu, 1) : '') + P(x, y, 5, C.tx) + s(x + 92, y - 9, 'v', { c: C.mu, b: 1 }) + s(at > 0 ? x + at - 4 : x + at - 4, y - 9, 'a_t', { c: C.d, b: 1 }) + s(at > 0 ? x - 26 : x + 9, y + 58, 'a_n', { c: C.s, b: 1 }) + s(at > 0 ? x + at + 6 : x + at - 14, y + an + 14, 'a', { c: C.p, b: 1 })); };
 return [pez(46, 'acceleri in curva', 'La tangenziale è concorde con la velocità: l’accelerazione totale punta in avanti e verso l’interno.'), pez(-46, 'freni in curva', 'La tangenziale è opposta alla velocità: l’accelerazione totale punta all’indietro e verso l’interno.')];
}

function figOrigini() {
 return T.svg(320, 180, 'Per andare da A al punto P si può passare da B: il vettore da A a P è la somma del vettore da A a B e di quello da B a P.', F(40, 150, 196, 128, C.d) + F(196, 128, 252, 40, C.s) + F(40, 150, 248, 38, C.p) + P(40, 150, 5, C.tx) + P(196, 128, 5, C.tx) + P(254, 36, 6, C.s) + s(22, 166, 'A', {}) + s(204, 144, 'B', {}) + s(264, 34, 'P', {}) + s(112, 162, 'r_{B/A}', { c: C.d }) + s(236, 98, 'r_{P/B}', { c: C.s }) + s(106, 84, 'r_{P/A}', { c: C.p }));
}
function figPioggia() {
 return [T.svg(180, 190, 'Visto da terra: la pioggia scende verticale a 6 metri al secondo e la bici va a destra a 8.', s(90, 18, 'da terra', { a: 'middle', b: 1 }) + F(40, 40, 40, 112, C.p) + F(66, 150, 162, 150, C.d) + s(50, 82, 'pioggia: 6', { c: C.p, g: 13 }) + s(114, 172, 'bici: 8', { a: 'middle', c: C.d, g: 13 })),
  T.svg(180, 190, 'Visto dalla bici: alla pioggia si aggiunge una velocità di 8 all’indietro e la risultante, 10 metri al secondo, arriva inclinata da davanti.', s(90, 18, 'dalla bici', { a: 'middle', b: 1 }) + F(140, 50, 140, 122, C.p) + F(140, 122, 44, 122, C.d) + F(140, 50, 47, 119, C.s) + arco(140, 50, 26, 217, 270, C.tx) + s(150, 90, '6', { c: C.p, g: 13 }) + s(92, 142, '−8', { a: 'middle', c: C.d, g: 13 }) + s(66, 80, '10', { c: C.s, b: 1 }) + s(112, 96, '53°', { g: 13 }))];
}
function figFiume() {
 var riva = function (d, t, dentro) { return T.svg(200, 200, d, T.riq(8, 40, 184, 124, { f: C.p, op: 0.1, r: 0 }) + L(8, 40, 192, 40, C.mu) + L(8, 164, 192, 164, C.mu) + s(100, 18, t, { a: 'middle', b: 1 }) + dentro + P(60, 164, 5, C.tx)); };
 return [riva('Prua perpendicolare alla riva: la corrente trascina la barca a valle e la strada è obliqua.', 'tempo minimo', F(60, 164, 60, 90, C.d) + F(60, 90, 104, 90, C.p) + F(60, 164, 134, 41, C.s) + s(38, 122, 'u', { c: C.d, b: 1 }) + s(74, 82, 'v_c', { c: C.p, b: 1 }) + s(112, 116, 'strada', { c: C.s, g: 13 }) + s(60, 186, 'prua dritta', { a: 'middle', g: 13 })),
  riva('Prua inclinata controcorrente: la componente contro la corrente la annulla e la barca va dritta all’altra riva.', 'strada minima', F(60, 164, 16, 105, C.d) + F(16, 105, 60, 105, C.p) + F(60, 164, 60, 41, C.s) + s(22, 146, 'u', { c: C.d, b: 1 }) + s(32, 98, 'v_c', { c: C.p, b: 1 }) + s(70, 80, 'strada', { c: C.s, g: 13 }) + s(104, 186, 'prua controcorrente', { a: 'middle', g: 13 }))];
}

function figRotte() {
 var X = function (x) { return 22 + x * 2.1; }, Y = function (y) { return 40 - y * 2.1; };
 return [T.svg(190, 200, 'Visto da terra: la nave A va a destra, la nave B sale. Le rotte si incrociano, ma B passa dall’incrocio 5 secondi dopo A.', s(95, 18, 'da terra', { a: 'middle', b: 1 }) + F(X(0), Y(0), X(78), Y(0), C.p) + F(X(60), Y(-60), X(60), Y(6), C.d) + P(X(0), Y(0), 5) + P(X(60), Y(-60), 5, C.d) + s(X(0) - 4, Y(0) + 22, 'A', { c: C.p }) + s(X(60) + 12, Y(-60), 'B', { c: C.d })),
  T.svg(190, 200, 'Visto da A, che sta fermo: B segue una retta inclinata e il punto più vicino è il piede della perpendicolare, a 12 metri.', s(95, 18, 'dalla nave A', { a: 'middle', b: 1 }) + F(X(60) + 26, Y(-60), X(-10) + 26, Y(-7.5), C.d) + L(X(0) + 26, Y(0), X(-7.2) + 26, Y(-9.6), C.s, 1) + P(X(0) + 26, Y(0), 5) + P(X(60) + 26, Y(-60), 5, C.d) + P(X(-7.2) + 26, Y(-9.6), 4, C.s) + s(X(0) + 36, Y(0) + 4, 'A fermo', { c: C.p, g: 13 }) + s(X(60) + 8, Y(-60) - 12, 'B', { c: C.d }) + s(10, 82, '12 m', { c: C.s, b: 1 }) + s(60, 132, 'v_{rel}', { c: C.d }))];
}
function figSicurezza() {
 return G({ h: 240, alt: 'Molte traiettorie con la stessa rapidità e angoli diversi, tutte sotto una parabola più grande che le tocca: la parabola di sicurezza.', x: [0, 46, 'x (m)'], y: [0, 24, 'y (m)'], tx: [[30, '30'], [40.8, '40,8']], ty: [[5, '5'], [9.4, '9,4'], [20.4, '20,4']],
  curve: [25, 36.2, 50, 63.3, 75].map(function (q) { var b = q === 36.2 || q === 63.3; return { f: pr(20, q), da: 0, a: 400 * Math.sin(2 * q * R) / 9.81, c: b ? C.p : C.mu, tr: !b }; }).concat([{ f: function (x) { return 20.387 - 9.81 * x * x / 800; }, da: 0, a: 40.77, c: C.s }]), seg: [[30, 0, 30, 9.35, C.mu, 1]], punti: [[30, 5, C.d], [30, 9.35, C.s]], testi: [[25, 17, 'qui non arrivi', { c: C.s }], [45.5, 7, 'due tiri', { c: C.d, a: 'end' }]] });
}
function figScimmia() {
 var X = function (x) { return 30 + x * 11; }, Y = function (y) { return 170 - y * 12; }, v = 20, a = Math.atan2(12, 20), y = function (x) { return x * 0.6 - 9.81 * x * x / (2 * v * v * Math.pow(Math.cos(a), 2)); };
 return T.svg(320, 200, 'Il dardo parte puntando dritto alla scimmia. La linea di mira è una retta; il dardo le cade sotto esattamente di quanto cade la scimmia, e i due si incontrano.', L(16, 170, 310, 170, C.mu) + L(X(0), Y(0), X(20), Y(12), C.mu, 1) + via(function (x) { return [X(x), Y(y(x))]; }, 0, 20, C.p) + F(X(20), Y(12), X(20), Y(y(20)) - 7, C.d) + F(X(10), Y(6), X(10), Y(y(10)) - 2, C.d) + P(X(20), Y(12), 5, C.d) + P(X(20), Y(y(20)), 6, C.s) + s(X(20) - 6, Y(12) - 10, 'scimmia', { a: 'middle', g: 13 }) + s(X(20) + 9, (Y(12) + Y(y(20))) / 2 + 4, '½gt²', { c: C.d, g: 13 }) + s(X(20) - 12, Y(y(20)) + 20, 'incontro', { a: 'middle', c: C.s, g: 13 }) + s(104, 88, 'linea di mira', { a: 'middle', g: 13, c: C.mu }));
}

SITO.teoria('fisica', 'b2', {
'c3': { filo: 'Il capitolo 2 rifatto nel piano. La novità è una sola: adesso la velocità è un <b>vettore</b>, quindi può cambiare anche solo perché gira. Da qui viene tutto: i proiettili sono due moti su una retta con lo stesso orologio, il moto circolare è una velocità che ruota, il moto relativo è una somma di frecce. Segue le lezioni (libro, p. 47–72).' },

'c3-1': { domanda: 'Il tachimetro segna 50 fisso per tutta la curva. Stai accelerando?', pezzi: [
 ['p', 'Sì. Il tachimetro misura solo <b>quanto</b> vai forte. La velocità dice anche <b>verso dove</b>, e in curva quello cambia. Se cambia la velocità, c’è un’accelerazione: la senti dalla portiera, che ti spinge verso l’interno.'],
 ['h', 'La posizione diventa una freccia'],
 ['p', 'Su una retta bastava x. Nel piano la posizione è il vettore ' + V('r') + ' che va dall’origine al punto. Le sue componenti sono x(t) e y(t), e ognuna è un moto su una retta come quelli del capitolo 2.'],
 ['fig', figCorda(), 'Lo spostamento Δr è la corda, non l’arco. Avvicinando B ad A la corda si adagia sulla curva: per questo la velocità è sempre tangente.'],
 ['f', V('v') + ' = ' + fr('d' + V('r'), 'dt') + ' = (ẋ, ẏ, ż) &nbsp; ' + V('a') + ' = ' + fr('d' + V('v'), 'dt') + '<br>v = |' + V('v') + '| = √(ẋ² + ẏ² + ż²)', [[V('v'), 'velocità: tangente alla traiettoria, dove non è zero'], ['v', 'senza freccia è la <b>rapidità</b>, quella del tachimetro'], [V('a'), 'accelerazione: di solito <b>non</b> è tangente']]],
 ['p', 'Al contrario si integra, un asse alla volta. Gli assi sono fissi, quindi i versori escono dall’integrale:'],
 ['f', V('v') + ' = ' + V('v') + '₀ + ' + intg('t₀', 't') + V('a') + ' dt′ &nbsp; ' + V('r') + ' = ' + V('r') + '₀ + ' + intg('t₀', 't') + V('v') + ' dt′'],
 ['h', 'Perché in curva acceleri'],
 ['fig', figDeltaV(), 'Nel primo disegno la strada, con due velocità lunghe uguali. Nel secondo le stesse frecce dalla stessa origine: la differenza non è zero e punta verso l’interno della curva.'],
 ['p', 'Per confrontare due velocità portale alla stessa origine. Δ' + V('v') + ' è la freccia da aggiungere alla prima per avere la seconda. È zero solo se coincidono in lunghezza <b>e</b> direzione.'],
 ['h', 'La strada e l’orario'],
 ['p', 'La <b>traiettoria</b> è l’insieme dei punti toccati: il binario. La <b>legge oraria</b> dice quando sei dove: l’orario del treno. Lo stesso binario si può fare in mille modi. Se la strada è già fissata basta un numero solo, l’<b>ascissa curvilinea</b> s(t): quanta strada hai fatto lungo la curva da un punto scelto, con un segno. La sua derivata ṡ è la velocità scalare e |ṡ| = |' + V('v') + '| (libro, p. 49).'],
 ['p', 'Con l’accelerazione invece no: s̈ <b>non</b> è il modulo di ' + V('a') + '. In curva col tachimetro fermo s̈ = 0 e ' + V('a') + ' non è zero. È il punto più importante della pagina.'],
 ['h', 'Come capire se la rapidità cresce'],
 ['passi', 'La derivata della rapidità', [['v² = ' + V('v') + ' · ' + V('v'), 'il modulo al quadrato è un prodotto scalare'], ['2v ' + fr('dv', 'dt') + ' = 2 ' + V('v') + ' · ' + V('a'), 'derivi i due membri'], [fr('dv', 'dt') + ' = ' + fr(V('v') + ' · ' + V('a'), 'v'), 'dividi per 2v (serve v ≠ 0)']]],
 ['p', 'Leggila così: conta solo la parte di ' + V('a') + ' <b>lungo</b> la velocità. Angolo acuto: acceleri. Ottuso: rallenti. Retto: giri e basta.'],
 ['es', 'tutto da una legge oraria (numeri inventati)', 'x = 3t, y = 4t − t² (metri e secondi). Traiettoria? A t = 0 e a t = 2 s la rapidità sta crescendo o calando? Fra 0 e 4 s, spostamento e strada?', [
  'Traiettoria: t = x/3, quindi y = 4x/3 − x²/9. Una parabola.',
  'Derivando: ' + V('v') + ' = (3, 4 − 2t) e ' + V('a') + ' = (0, −2). L’accelerazione è costante.',
  'A t = 0: v = √(3² + 4²) = 5 m/s. Prodotto scalare: 4 · (−2) = −8. Quindi dv/dt = −8/5 = −1,6 m/s²: rallenta.',
  'A t = 2 s: ' + V('v') + ' = (3, 0), perpendicolare ad ' + V('a') + '. dv/dt = 0: è il punto dove va più piano, 3 m/s.',
  'A t = 4 s è in (12, 0). Spostamento: 12 m.',
  'Strada: ∫ v dt = ∫ √(9 + (4 − 2t)²) dt fra 0 e 4. Viene 14,9 m, più della corda.'],
  'Il modulo di a è sempre 2 m/s², ma dv/dt cambia da istante a istante. Sono due cose diverse.'],
 ['err', 'Scambiare |d' + V('r') + '/dt| con d|' + V('r') + '|/dt. Il primo è la rapidità. Il secondo dice quanto in fretta ti <b>allontani dall’origine</b>. Se giri in tondo attorno all’origine il primo è v e il secondo è zero.'],
 ['idea', 'Un vettore può cambiare in due modi: allungarsi o girare. Tutto il capitolo consiste nel tenere separati i due effetti.'],
 ['ricorda', ['Perché rapidità costante non vuol dire accelerazione zero.', 'Perché la velocità è tangente alla traiettoria.', 'Differenza fra traiettoria e legge oraria.', 'Che segno ha v · a quando il corpo rallenta, e perché.']],
 ['prova', [
  ['Può essere costante la velocità e non la rapidità?', 'No. Se il vettore non cambia, non cambia neanche la sua lunghezza. È vero solo il contrario.'],
  ['Un corpo ha a costante e non nulla. Si muove per forza su una retta?', 'No. Succede solo se la velocità iniziale è zero oppure parallela ad a. Altrimenti è una parabola: un sasso lanciato di lato.'],
  ['La velocità media su un giro completo di pista?', 'Zero: lo spostamento è zero. La rapidità media invece è lunghezza della pista diviso tempo.']]]
] },

'c3-2': { domanda: 'Una palla parte in orizzontale dal bordo del tavolo, un’altra la lasci cadere accanto nello stesso istante. Quale tocca terra prima?', pezzi: [
 ['p', 'Insieme. La spinta di lato non cambia la caduta: in verticale partono tutte e due da ferme e hanno la stessa accelerazione. Se questo ti convince, i proiettili sono già fatti.'],
 ['h', 'Due moti, un solo orologio'],
 ['p', 'Ipotesi: niente aria e g uguale dappertutto. Con y verso l’alto l’accelerazione è ' + V('a') + ' = (0, −g). Quindi lungo x non succede niente e la velocità resta quella. Lungo y è la caduta libera del capitolo 2.'],
 ['fig', figComponenti(), 'La componente orizzontale è sempre lunga uguale. La verticale si accorcia, si annulla in cima e poi punta in basso.'],
 ['f', 'v_x = v₀ cos θ<br>v_y = v₀ sin θ − gt<br>x = x₀ + v₀ cos θ · t<br>y = y₀ + v₀ sin θ · t − ½gt²', [['v₀', 'rapidità al lancio'], ['θ', 'angolo sopra l’orizzontale'], ['t', '<b>lo stesso</b> nelle due righe: è l’unico ponte fra x e y']]],
 ['idea', 'La strategia è sempre questa: <b>una coordinata ti dà il tempo, l’altra usa quel tempo</b>. Vuoi la gittata? Il tempo te lo dice y. Vuoi sapere a che altezza passi sopra un muro? Il tempo te lo dice x.'],
 ['h', 'Tornare alla stessa quota'],
 ['passi', 'Tempo di volo e gittata', [['v₀ sin θ · T − ½gT² = 0', 'chiedi y = y₀'], ['T = ' + fr('2v₀ sin θ', 'g'), 'l’altra radice, T = 0, è il lancio'], ['D = v₀ cos θ · T', 'adesso usi x'], ['D = ' + fr('v₀² sin 2θ', 'g'), 'perché 2 sin θ cos θ = sin 2θ']]],
 ['p', 'La gittata D è massima quando sin 2θ = 1, cioè a 45°. E poiché sin 2θ è uguale per θ e 90° − θ, due angoli complementari danno la stessa gittata: uno teso e veloce, l’altro alto e lento.'],
 ['fig', figAngoli(), 'Tutti i tiri partono a 20 m/s. 30° e 60° cadono nello stesso punto (35,3 m), 15° e 75° pure. A 45° arrivi più lontano.'],
 ['h', 'In cima'],
 ['p', 'In cima è zero <b>solo v_y</b>. La palla va ancora avanti con v_x e l’accelerazione è sempre g verso il basso.'],
 ['f', 't_s = ' + fr('v₀ sin θ', 'g') + ' &nbsp; h_{max} = y₀ + ' + fr('v₀² sin²θ', '2g'), [['t_s', 'tempo di salita'], ['h_{max}', 'dipende solo dalla parte verticale di v₀']]],
 ['h', 'La forma della curva'],
 ['p', 'Per la traiettoria elimini il tempo: t = (x − x₀)/(v₀ cos θ) e lo metti in y.'],
 ['f', 'y = y₀ + (x − x₀) tan θ − ' + fr('g (x − x₀)²', '2v₀² cos²θ'), [['ipotesi', 'cos θ ≠ 0: un lancio verticale non ha una y(x)']]],
 ['p', 'È una parabola verso il basso. Usala quando il tempo non lo sai e non te lo chiedono: «passa sopra il muro?».'],
 ['h', 'Partenza e arrivo a quote diverse'],
 ['p', 'Le formule con sin 2θ <b>non valgono più</b>. Torni a y(T) = y_f, che è un’equazione di secondo grado, e tieni la radice positiva:'],
 ['f', 'T = ' + fr('v_{0y} + √(v_{0y}² + 2g(y₀ − y_f))', 'g') + '<br>D = v_{0x} T', [['y_f', 'quota di arrivo; se è più bassa, y₀ − y_f è positivo']]],
 ['es', 'dal balcone (numeri inventati)', 'Lanci da 15 m di altezza a 20 m/s, con θ = 30°. Quota massima, tempo di volo, distanza e rapidità all’arrivo?', [
  'Componenti: v_{0x} = 20 · 0,8660 = 17,32 m/s; v_{0y} = 20 · 0,5 = 10 m/s.',
  'Quota massima: 15 + 10²/(2 · 9,81) = 20,1 m.',
  'Tempo: T = (10 + √(100 + 294,3))/9,81 = 3,04 s. L’altra radice è negativa: sarebbe prima del lancio.',
  'Distanza: 17,32 · 3,0435 = 52,7 m.',
  'All’arrivo v_y = 10 − 9,81 · 3,0435 = −19,9 m/s. Rapidità: √(300 + 394,3) = 26,3 m/s.'],
  '20,1 m, 3,04 s, 52,7 m, 26,3 m/s.'],
 ['fig', figBalcone(), 'La formula v₀² sin 2θ / g darebbe 35,3 m: è il punto in cui la palla ripassa alla quota del balcone, non quello in cui tocca terra.'],
 ['p', 'Dall’alto anche l’angolo migliore cambia: conviene tirare più basso di 45°, perché il tempo di caduta te lo regala l’altezza. Se parti da h sopra il suolo:'],
 ['f', 'tan θ_{ott} = ' + fr('v₀', '√(v₀² + 2gh)'), [['controllo', 'con h = 0 torna 1, cioè 45°']]],
 ['tab', ['Angolo', 'Distanza dal balcone'], [['30°', '52,7 m'], ['37,2° (il migliore)', '53,7 m'], ['45°', '52,4 m']]],
 ['err', 'Usare «gittata = v₀² sin 2θ / g» o «45°» in automatico. Prima domanda sempre: <b>parte e arriva alla stessa quota?</b> Secondo errore classico: scrivere v = 0 in cima.'],
 ['ricorda', ['Le quattro equazioni e le due ipotesi.', 'Come ricavare T e D per la stessa quota.', 'Che cosa valgono v_x, v_y e a in cima.', 'Perché 45° vale solo a quota uguale.', 'Come si elimina il tempo per avere y(x).']],
 ['prova', [
  ['Spari un colpo orizzontale a 300 m/s e ne lasci cadere uno dalla stessa altezza di 2 m. Quanto ci mettono?', 'Tutti e due √(2h/g) = √(4/9,81) = 0,64 s. Intanto quello sparato ha fatto più di 190 m.'],
  ['Raddoppi v₀ a pari angolo. Gittata e quota massima?', 'Diventano quattro volte tanto: c’è v₀². Il tempo di volo invece raddoppia soltanto.'],
  ['In quale punto la rapidità è minima, e quanto vale?', 'In cima: v₀ cos θ. Lì v e a sono perpendicolari, quindi dv/dt = 0.']]]
] },

'c3-3': { domanda: 'Su una giostra sei a 2 m dal centro e un tuo amico a 4 m. Chi va più forte? Chi accelera di più?', pezzi: [
 ['p', 'Lui, in tutti e due i casi, e il doppio di te. Fate un giro nello stesso tempo, ma il suo giro è lungo il doppio. Quello che avete <b>uguale</b> è la velocità angolare.'],
 ['h', 'Basta un angolo'],
 ['p', 'Sul cerchio il raggio non cambia: per sapere dove sei basta θ, in <b>radianti</b>. L’arco è s = Rθ. Derivi e hai tutto.'],
 ['f', 'ω = θ̇ &nbsp; α = ω̇ = θ̈<br>v = Rω', [['ω', 'velocità angolare (rad/s); il segno dice il verso di rotazione'], ['α', 'accelerazione angolare (rad/s²)'], ['v', 'velocità lungo la circonferenza, con il segno di ω']]],
 ['p', 'Le formule di θ sono quelle di x con altre lettere. Se α è costante:'],
 ['tab', ['Sulla retta', 'Sul cerchio'], [['x', 'θ'], ['v', 'ω'], ['a', 'α'], ['v = v₀ + at', 'ω = ω₀ + αt'], ['x = x₀ + v₀t + ½at²', 'θ = θ₀ + ω₀t + ½αt²'], ['v² = v₀² + 2aΔx', 'ω² = ω₀² + 2αΔθ']]],
 ['p', 'Se ω è costante il moto è <b>uniforme</b>. Un giro sono 2π radianti:'],
 ['f', 'T = ' + fr('2π', '|ω|') + ' &nbsp; f = ' + fr('1', 'T') + ' &nbsp; v = ' + fr('2πR', 'T'), [['T', 'periodo: secondi per un giro'], ['f', 'frequenza: giri al secondo (Hz)']]],
 ['h', 'Due versori che girano con te'],
 ['fig', figPolari(), 'Il versore ρ̂ punta sempre in fuori, θ̂ sempre avanti lungo la tangente. Sono lunghi 1, ma la direzione cambia mentre P si muove.'],
 ['f', 'ρ̂ = cos θ î + sin θ ĵ<br>θ̂ = −sin θ î + cos θ ĵ<br>' + V('r') + ' = R ρ̂', [['ρ̂', 'versore radiale (nei tuoi appunti è r̂: stessa cosa)'], ['θ̂', 'versore tangenziale, verso gli angoli crescenti']]],
 ['p', 'Il primo blocco avvisava: si derivano solo le componenti se i versori sono fissi. Questi non lo sono, e la loro derivata è proprio quello che cerchiamo.'],
 ['passi', 'Velocità e accelerazione', [[fr('dρ̂', 'dt') + ' = ω θ̂', 'derivi seno e coseno: esce θ̇ = ω'], [fr('dθ̂', 'dt') + ' = −ω ρ̂', 'uguale, e viene un meno: punta al centro'], [V('v') + ' = R ω θ̂', 'derivata di R ρ̂, con R fisso'], [V('a') + ' = R ω̇ θ̂ + R ω ' + fr('dθ̂', 'dt'), 'regola del prodotto'], [V('a') + ' = Rα θ̂ − Rω² ρ̂', 'un pezzo tangente e uno verso il centro']]],
 ['f', 'a_c = Rω² = ' + fr('v²', 'R'), [['a_c', 'accelerazione <b>centripeta</b>: c’è sempre, se il corpo si muove sul cerchio'], ['Rα', 'pezzo tangenziale: c’è solo se cambia la rapidità']]],
 ['h', 'La stessa cosa col disegno'],
 ['fig', figTriangolo(), 'Ogni velocità è perpendicolare al suo raggio: se il raggio gira di Δθ, gira di Δθ anche la velocità. La base del triangolo è Δv.'],
 ['p', 'Per Δθ piccolo la base è circa v Δθ. Diviso Δt: a = vω = v²/R. E la base di un triangolo isoscele molto stretto è quasi perpendicolare ai lati: a è perpendicolare a ' + V('v') + ', verso il centro.'],
 ['es', 'la centrifuga (numeri inventati)', 'Il cestello ha raggio 0,30 m e arriva a 1200 giri al minuto in 20 s, da fermo, con α costante. Velocità e accelerazione del bordo a regime? Quanti giri fa mentre accelera?', [
  'Prima le unità: 1200/60 = 20 giri al secondo. ω = 2π · 20 = 125,7 rad/s.',
  'v = Rω = 0,30 · 125,7 = 37,7 m/s.',
  'a_c = Rω² = 0,30 · 125,66² = 4737 m/s². Diviso g fa circa 483.',
  'α = 125,66/20 = 6,283 rad/s².',
  'Δθ = ½ · 6,283 · 20² = 1257 rad. Diviso 2π: 200 giri.'],
  '37,7 m/s, quasi 500 volte g, 200 giri. Controllo: da ferma a 20 giri/s la media è 10, per 20 s fa 200.'],
 ['err', 'Lasciare i gradi o i giri al minuto nelle formule. s = Rθ, v = Rω e a = Rω² valgono <b>solo in radianti</b>. Con i giri al minuto: ω = 2π · n/60.'],
 ['idea', 'a_c cresce o cala con il raggio? Dipende da che cosa tieni fermo. A pari ω (la giostra) usa Rω²: cresce. A pari v (due curve alla stessa andatura) usa v²/R: più la curva è stretta, più è grande.'],
 ['int', '«Centripeta» dice solo <b>verso dove</b> punta l’accelerazione. Non è una forza nuova: chi la produce (fune, attrito, gravità) si decide volta per volta, nel Blocco 3.'],
 ['ricorda', ['Che cosa è uguale per tutti i punti di una giostra e che cosa no.', 'Le derivate dei due versori, ricavate.', 'Le due forme di a_c e quando usare l’una o l’altra.', 'Perché nel moto uniforme a non è zero ma dv/dt sì.']],
 ['prova', [
  ['Nel moto circolare uniforme l’accelerazione è costante?', 'Il modulo sì, il vettore no: punta sempre al centro, quindi gira anche lui.'],
  ['La lancetta dei secondi è lunga 10 cm. ω e a della punta?', 'ω = 2π/60 = 0,105 rad/s. a = 0,10 · 0,1047² = 0,0011 m/s²: non te ne accorgi.'],
  ['Perché con l’origine nel centro vale a = −ω² r (vettori), nel moto uniforme?', 'Perché r = R ρ̂ e a = −Rω² ρ̂. È la stessa forma della molla: a proporzionale alla posizione, con il meno. Tornerà.']]]
] },

'c3-4': { domanda: 'Stai girando a sinistra e freni. Verso dove punta la tua accelerazione?', pezzi: [
 ['p', 'Un po’ indietro, perché freni, e un po’ a sinistra, perché giri. Questa pagina rende preciso quel «un po’», e vale per <b>qualunque</b> curva, non solo per il cerchio.'],
 ['h', 'Ogni curva è un cerchio, da vicino'],
 ['p', 'Quando affronti una curva strana, in ogni istante il volante è girato di un certo angolo. Se lo bloccassi lì, faresti un cerchio. Il raggio di quel cerchio è il <b>raggio di curvatura</b> ρ in quel punto. Curva stretta: ρ piccolo. Rettilineo: ρ infinito.'],
 ['fig', figOsculatore(), 't̂ è lungo la velocità, n̂ è perpendicolare e punta verso l’interno della curva, cioè verso il centro del cerchio che la accompagna.'],
 ['f', V('a') + ' = ' + fr('dv', 'dt') + ' t̂ + ' + fr('v²', 'ρ') + ' n̂<br>a = √(a_t² + a_n²)', [['a_t', 'tangenziale, dv/dt: cambia <b>quanto</b> vai forte; ha un segno'], ['a_n', 'normale, v²/ρ: cambia <b>dove</b> vai; mai negativa'], ['v', 'qui è la rapidità, v ≥ 0']]],
 ['p', 'Si chiamano componenti <b>intrinseche</b> perché non dipendono dagli assi che scegli: le decide la curva.'],
 ['passi', 'Da dove viene v²/ρ', [['t̂ = (cos φ, sin φ)', 'φ è l’angolo della tangente con un asse fisso'], [fr('dt̂', 'dt') + ' = φ̇ n̂', 'stesso conto del cerchio: un versore può solo girare'], ['φ̇ = ' + fr('dφ', 'ds') + ' ' + fr('ds', 'dt') + ' = ' + fr('v', 'ρ'), 'ρ = ds/dφ: quanta strada fai per girare di un radiante'], [V('a') + ' = ' + fr('d(v t̂)', 'dt') + ' = ' + fr('dv', 'dt') + ' t̂ + v ' + fr('v', 'ρ') + ' n̂', 'regola del prodotto']]],
 ['p', 'Il conto è scritto per una curva a sinistra, con φ che cresce. Se la curva va a destra n̂ si prende dall’altra parte: la regola è che punta sempre verso l’interno.'],
 ['tab', ['Moto', 'a_t', 'a_n'], [['rettilineo uniforme', '0', '0'], ['rettilineo che frena', 'negativa', '0'], ['circolare uniforme', '0', 'v²/R'], ['circolare vario', 'Rα (se ω > 0)', 'v²/R'], ['qualunque', 'dv/dt', 'v²/ρ']]],
 ['h', 'Freni o acceleri in curva'],
 ['fig', figFreno(), 'La parte normale è uguale nei due casi. Cambia la tangenziale: a punta davanti alla perpendicolare se acceleri, dietro se freni.'],
 ['es', 'frenata in curva (numeri inventati)', 'Curva di raggio 50 m, vai a 15 m/s e la rapidità cala di 3 m/s ogni secondo. Modulo di a e angolo con la velocità?', [
  'a_t = −3 m/s².',
  'a_n = 15²/50 = 4,5 m/s².',
  'a = √(3² + 4,5²) = 5,41 m/s².',
  'cos β = −3/5,41 = −0,555, quindi β = 124°. Ottuso: stai rallentando.'],
  '5,41 m/s², a 124° dalla velocità. Per l’angolo usa cos β = a_t/a: funziona anche quando a_t è negativa.'],
 ['h', 'Partire da fermi su un cerchio'],
 ['p', 'Un caso delle lezioni (libro, p. 56): parti da fermo su un cerchio con a_t costante. Dopo una strada s, quanto è inclinata ' + V('a') + '? Il tempo non serve:'],
 ['passi', 'L’angolo non dipende da a_t', [['v² = 2 a_t s', 'come sulla retta, lungo l’arco'], ['a_n = ' + fr('v²', 'R') + ' = ' + fr('2 a_t s', 'R'), 'metti v²'], ['tan β = ' + fr('a_n', 'a_t') + ' = ' + fr('2s', 'R') + ' = 2Δθ', 'a_t se ne va']]],
 ['p', 'All’inizio ' + V('a') + ' è tutta in avanti, poi si piega verso il centro. Dopo un quarto di giro tan β = π, cioè β = 72,3°. Vale per qualunque raggio e qualunque a_t.'],
 ['h', 'Il raggio di curvatura di un proiettile'],
 ['p', 'Quando ' + V('a') + ' la conosci già, la formula si usa al contrario: proietti ' + V('a') + ' sulla perpendicolare a ' + V('v') + ', trovi a_n e da lì ρ = v²/a_n.'],
 ['es', 'quanto è stretta la parabola (numeri inventati)', 'Lancio a 20 m/s e 30°. Raggio di curvatura in cima e appena lanciato?', [
  'In cima la velocità è orizzontale e g è tutta normale: a_n = g.',
  'v = v₀ cos 30° = 17,32 m/s, quindi ρ = 300/9,81 = 30,6 m.',
  'Al lancio v = 20 m/s. La parte di g perpendicolare alla velocità è g cos 30° = 8,50 m/s².',
  'ρ = 400/8,496 = 47,1 m.'],
  '30,6 m in cima e 47,1 m al lancio: la parabola è più stretta in cima.'],
 ['f', 'ρ = ' + fr('v³', '|v_x a_y − v_y a_x|'), [['quando', 'hai x(t) e y(t) e non vuoi ragionare con gli angoli'], ['perché', 'a_n = |' + V('v') + ' × ' + V('a') + '|/v: il prodotto vettoriale tiene la parte perpendicolare']]],
 ['err', 'Credere che a_t sia il modulo dell’accelerazione, o scrivere a = a_t + a_n. Sono <b>perpendicolari</b>: si sommano con Pitagora. E dv/dt vuole la derivata della rapidità, non di una componente di ' + V('v') + '.'],
 ['idea', 'Lungo la velocità: cambia il tachimetro. Di traverso: gira il volante. Ogni accelerazione è la somma di questi due pezzi, e nient’altro.'],
 ['ricorda', ['Che cosa fanno a_t e a_n, una per una.', 'Che cos’è ρ, con le parole.', 'Il ricavo di v²/ρ.', 'Quanto valgono nel moto rettilineo e nel circolare uniforme.', 'Come si trova ρ in cima a una parabola.']],
 ['prova', [
  ['In un punto di flesso, dove la curva passa da sinistra a destra, quanto vale a_n?', 'Zero: lì la curva è dritta, ρ è infinito. Può restare a_t.'],
  ['Raddoppi la rapidità nella stessa curva. a_n?', 'Quattro volte tanto. È il motivo per cui «solo un po’ più veloce» in curva conta molto.'],
  ['Un corpo ha a costante in modulo e sempre perpendicolare a v, nel piano. Che moto fa?', 'Circolare uniforme. a_t = 0, quindi v è costante; allora anche ρ = v²/a è costante: un cerchio.']]]
] },

'c3-5': { domanda: 'La pioggia cade dritta e tu vai in bici. Perché ti bagni davanti?', pezzi: [
 ['p', 'Perché rispetto a te la pioggia arriva da davanti. Non è un’impressione: nel tuo riferimento ha davvero una velocità orizzontale. La velocità è sempre <b>rispetto a qualcuno</b>.'],
 ['h', 'Passare da un osservatore all’altro'],
 ['fig', figOrigini(), 'Per andare da A a P puoi passare da B. Vale in ogni istante, anche se B si muove.'],
 ['p', 'Se gli assi di A e B restano paralleli (B trasla, non ruota), derivi rispetto al tempo e la stessa somma vale per velocità e accelerazioni:'],
 ['f', V('v') + '<sub>P/A</sub> = ' + V('v') + '<sub>P/B</sub> + ' + V('v') + '<sub>B/A</sub><br>' + V('a') + '<sub>P/A</sub> = ' + V('a') + '<sub>P/B</sub> + ' + V('a') + '<sub>B/A</sub>', [['P/A', 'si legge «P visto da A»'], ['trucco', 'le B interne si cancellano: P/<b>B</b> + <b>B</b>/A dà P/A'], ['scambio', V('v') + '<sub>A/B</sub> = −' + V('v') + '<sub>B/A</sub>']]],
 ['p', 'Il libro scrive la stessa cosa con gli apici: ' + V('v') + ' per chi sta a terra, ' + V('v') + '′ per chi si muove (p. 69). Gli indici sono più lunghi ma non ti fanno sbagliare.'],
 ['es', 'la pioggia (numeri inventati)', 'La pioggia scende verticale a 6 m/s, tu vai in bici a 8 m/s. Con che velocità e da che angolo la vedi arrivare?', [
  'Cerco pioggia/bici. So pioggia/terra e bici/terra.',
  'pioggia/bici = pioggia/terra + terra/bici, cioè pioggia/terra <b>meno</b> bici/terra.',
  'Componenti: orizzontale 0 − 8 = −8; verticale −6.',
  'Modulo: √(8² + 6²) = 10 m/s. Angolo dalla verticale: tan = 8/6, cioè 53,1°.'],
  '10 m/s, inclinata di 53,1° dalla verticale, da davanti. L’ombrello va inclinato in avanti.'],
 ['fig', figPioggia(), 'Mettersi sulla bici vuol dire togliere a tutti la velocità della bici: tu diventi fermo e la pioggia guadagna 8 m/s all’indietro.'],
 ['h', 'Chi si accorge del moto'],
 ['p', 'Se ' + V('v') + '<sub>B/A</sub> è costante, la sua derivata è zero: <b>le accelerazioni sono uguali</b> per i due osservatori. Lanci una palla dritta in alto su un treno che va regolare: tu la vedi salire e scendere, da terra è una parabola, e tutti e due misurate g (libro, p. 69). Ti ricade in mano.'],
 ['p', 'Se invece il treno frena, ' + V('a') + '<sub>B/A</sub> non è zero e i due non sono più d’accordo. Da qui parte la prima legge di Newton, nel Blocco 3.'],
 ['h', 'Attraversare un fiume'],
 ['p', 'La prua dice la direzione rispetto all’<b>acqua</b>. La strada vista da riva è la somma con la corrente. Le domande possibili sono due, e hanno risposte diverse:'],
 ['fig', figFiume(), 'u è la velocità della barca rispetto all’acqua, lunga uguale nei due casi; v_c è la corrente. Cambia solo dove punti la prua.'],
 ['tab', ['', 'Tempo minimo', 'Strada minima'], [['prua', 'perpendicolare alla riva', 'controcorrente, con sin β = v_c/u'], ['velocità verso l’altra riva', 'u', '√(u² − v_c²)'], ['tempo', 'L/u', 'L/√(u² − v_c²)'], ['quando si può', 'sempre', 'solo se u > v_c']]],
 ['es', 'due traversate (numeri inventati)', 'Fiume largo 120 m, corrente 1,5 m/s, barca 2,5 m/s rispetto all’acqua. Confronta i due modi.', [
  'Tempo minimo: 120/2,5 = 48 s. Intanto la corrente ti porta a valle di 1,5 · 48 = 72 m. Strada: √(120² + 72²) = 140 m.',
  'Strada minima: la prua deve annullare 1,5 m/s. sin β = 1,5/2,5 = 0,6, cioè 36,9° dalla perpendicolare, controcorrente.',
  'Verso l’altra riva resta √(2,5² − 1,5²) = 2 m/s. Tempo: 120/2 = 60 s.'],
  '48 s arrivando 72 m più a valle, oppure 60 s arrivando di fronte.'],
 ['p', 'La corrente non cambia il tempo di traversata: conta solo la componente verso l’altra riva. È di nuovo «due moti, un solo orologio», come nei proiettili.'],
 ['err', 'Sommare i <b>moduli</b>: 2,5 + 1,5 o 2,5 − 1,5 vanno bene solo se i vettori sono sulla stessa retta. L’altro errore è scambiare la direzione della prua (rispetto all’acqua) con la strada vista da riva.'],
 ['idea', 'Scegli il riferimento in cui il problema è più facile, fai lì il conto, poi torni indietro. Il tempo e le distanze fra due corpi non cambiano; le velocità e gli spostamenti sì.'],
 ['int', 'Due limiti. A velocità vicine a quella della luce la somma non è più questa (relatività). E se il secondo riferimento <b>ruota</b>, come una giostra, compaiono termini in più: qui gli assi restano paralleli.'],
 ['ricorda', ['La regola degli indici, con un esempio.', 'Quando due osservatori misurano la stessa accelerazione.', 'Prua e strada: che cosa sono, rispetto a chi.', 'Perché il tempo minimo non è la strada minima.']],
 ['prova', [
  ['Cammini a 1 m/s verso la coda di un treno che va a 20 m/s. Da terra?', '19 m/s in avanti: 20 − 1. Verso la testa sarebbero 21.'],
  ['La barca fa 1 m/s e la corrente 2 m/s. Puoi arrivare di fronte?', 'No: neanche tutta controcorrente annulli 2 m/s. Finisci a valle comunque. La deriva più piccola si ha puntando a 30° dalla perpendicolare, controcorrente.'],
  ['Un aereo deve andare a nord con vento verso est. Dove punta il muso?', 'Un po’ a ovest, quanto basta per annullare il vento. È lo stesso disegno della barca con la strada minima.']]]
] },

'c3-6': { domanda: 'Le rotte di due navi si incrociano. Vuol dire che si scontrano?', pezzi: [
 ['p', 'No: possono passare dall’incrocio in momenti diversi. Che le <b>traiettorie</b> si taglino non basta, servono stesso posto e <b>stesso istante</b>. Questa pagina raccoglie i trucchi che servono nelle schede.'],
 ['h', 'Incontro: due equazioni, un tempo solo'],
 ['f', V('r') + '₁(t*) = ' + V('r') + '₂(t*)', [['x', 'x₁(t*) = x₂(t*)'], ['y', 'y₁(t*) = y₂(t*)'], ['t*', 'deve venire <b>lo stesso</b> dalle due righe']]],
 ['p', 'Nel piano sono due condizioni e una sola incognita t*. In genere non c’è soluzione. Per questo il problema ti lascia libero qualcos’altro, un angolo o una rapidità: è quella la seconda incognita.'],
 ['h', 'Se non si scontrano: quanto si avvicinano'],
 ['p', 'Mettiti su una delle due navi. Da lì sei fermo e l’altra va dritta, con velocità relativa costante. La distanza minima è la <b>perpendicolare</b> da te a quella retta.'],
 ['fig', figRotte(), 'Lo stesso moto visto da terra e dalla nave A. Dalla nave il problema è diventato geometria: distanza di un punto da una retta.'],
 ['passi', 'Istante della distanza minima', [[V('r') + '<sub>rel</sub> = ' + V('r') + '₀ + ' + V('v') + '<sub>rel</sub> t', 'posizione di B vista da A'], ['d² = |' + V('r') + '<sub>rel</sub>|²', 'minimizzi il quadrato: stesso istante, niente radici'], ['2 ' + V('r') + '<sub>rel</sub> · ' + V('v') + '<sub>rel</sub> = 0', 'derivata nulla: i due vettori sono perpendicolari'], ['t* = −' + fr(V('r') + '₀ · ' + V('v') + '<sub>rel</sub>', 'v_{rel}²'), 'se viene negativo, si stanno già allontanando']]],
 ['es', 'due navi (numeri inventati)', 'A parte dall’origine e va a est a 4 m/s. B parte da (60, −60) m e va a nord a 3 m/s. Quanto si avvicinano?', [
  'Incrocio in (60, 0): A ci arriva a 60/4 = 15 s, B a 60/3 = 20 s. Non si scontrano.',
  'B visto da A: posizione iniziale (60, −60), velocità (0 − 4, 3 − 0) = (−4, 3), modulo 5 m/s.',
  't* = −(60 · (−4) + (−60) · 3)/25 = 420/25 = 16,8 s.',
  'In quell’istante la posizione relativa è (60 − 67,2, −60 + 50,4) = (−7,2, −9,6) m.',
  'Distanza: √(7,2² + 9,6²) = 12 m.'],
  '12 m, a 16,8 s. Non è né quando A passa dall’incrocio né quando ci passa B: sta in mezzo.'],
 ['h', 'Mirare a chi cade'],
 ['p', 'Un dardo parte verso una scimmia appesa, che si lascia cadere proprio allora (libro, p. 66). Dove miri? <b>Dritto alla scimmia.</b> Dardo e scimmia hanno la stessa accelerazione, quindi quella relativa è zero: visto dalla scimmia il dardo va dritto e uniforme.'],
 ['fig', figScimmia(), 'Senza gravità il dardo seguirebbe la linea di mira. Con la gravità scende sotto la linea di ½gt², esattamente quanto scende la scimmia.'],
 ['p', 'Il tempo d’incontro è distanza iniziale diviso v₀. Unica condizione: che la scimmia non sia già a terra, cioè t* < √(2h/g).'],
 ['h', 'Fin dove arrivi con una certa rapidità'],
 ['p', 'Hai v₀ fissata e scegli l’angolo. Quali punti puoi colpire? Invece di derivare, chiedi che l’angolo <b>esista</b>. È il metodo del libro (p. 62).'],
 ['passi', 'La parabola di sicurezza', [['y = xu − ' + fr('gx²', '2v₀²') + ' (1 + u²)', 'traiettoria, con u = tan θ e 1/cos²θ = 1 + u²'], [fr('gx²', '2v₀²') + ' u² − xu + y + ' + fr('gx²', '2v₀²') + ' = 0', 'punto (x, y) dato: secondo grado in u'], ['x² − ' + fr('2gx²', 'v₀²') + ' (y + ' + fr('gx²', '2v₀²') + ') ≥ 0', 'il discriminante non può essere negativo'], ['y ≤ ' + fr('v₀²', '2g') + ' − ' + fr('gx²', '2v₀²'), 'dividi per x² e isoli y']]],
 ['fig', figSicurezza(), 'Tiri a 20 m/s. Sotto la curva più esterna ogni punto si colpisce con due angoli, su quella curva con uno solo, sopra con nessuno.'],
 ['p', 'Letta al contrario dà la <b>rapidità minima</b> per colpire (x, y): il punto deve stare sulla curva. Risolvendo in v₀²:'],
 ['f', 'v_{min}² = g (y + √(x² + y²))', [['controllo', 'con y = 0 torna v² = gx: la gittata massima in piano'], ['x, y', 'bersaglio, con l’origine nel punto di lancio']]],
 ['es', 'due angoli per un bersaglio (numeri inventati)', 'Tiri a 20 m/s verso un punto a 30 m di distanza e 5 m di altezza. Ci arrivi? Con quali angoli? Qual è la rapidità minima?', [
  'gx²/(2v₀²) = 9,81 · 900/800 = 11,04 m.',
  'Quota massima raggiungibile lì: 400/19,62 − 11,04 = 9,35 m. 5 è meno: ci arrivi.',
  'Equazione: A u² − 30u + B = 0, con A = 11,04 e B = 5 + 11,04 = 16,04. Radici: u = 0,731 e u = 1,99.',
  'Angoli: 36,2° (teso) e 63,3° (a campanile).',
  'Rapidità minima: √(9,81 · (5 + √(900 + 25))) = 18,6 m/s.'],
  'Sì, a 36,2° oppure a 63,3°. Con meno di 18,6 m/s non ci arrivi con nessun angolo.'],
 ['h', 'Passare per due punti'],
 ['p', 'Barriera e traversa, rete e linea di fondo: scrivi x e y per ogni punto, quattro equazioni. Poi parti da x: v_x è costante, quindi <b>i tempi stanno fra loro come le distanze</b>. Se il primo punto è a metà strada, t₁ = t₂/2. Sostituito nelle y, il resto è algebra (libro, p. 65).'],
 ['h', 'La procedura, sempre'],
 ['ul', ['Disegno, assi, origine e istante zero: <b>uno solo</b> per tutti i corpi.', 'Condizioni iniziali con i segni.', 'Legge di ' + V('a') + ' per ogni corpo.', 'Equazioni per componenti, poi la condizione del problema (incontro, stessa quota, distanza minima).', 'Controllo: unità, segni, casi limite, e se il tempo trovato ha senso.']],
 ['err', 'Trovare dove si incrociano le due <b>traiettorie</b> y(x) e chiamarlo incontro. Eliminando il tempo hai buttato via proprio l’informazione che serve. Secondo errore: usare due cronometri diversi se uno parte dopo.'],
 ['idea', 'Tre domande diverse, tre mosse: «si incontrano?» uguaglia le posizioni; «quanto si avvicinano?» vai nel riferimento di uno dei due; «è possibile?» guarda il segno del discriminante.'],
 ['ricorda', ['Differenza fra rotte che si incrociano e incontro.', 'Perché alla distanza minima r e v relative sono perpendicolari.', 'Perché si mira dritto alla scimmia.', 'Da dove viene la parabola di sicurezza.', 'I cinque passi della procedura.']],
 ['prova', [
  ['Due sassi lanciati nello stesso istante, da punti diversi, senza aria. Come si muove uno visto dall’altro?', 'Rettilineo uniforme: hanno la stessa accelerazione g, quella relativa è zero. La distanza minima si trova come per le navi.'],
  ['Una nave vista da te resta sempre nella stessa direzione e si avvicina. Buono o cattivo segno?', 'Pessimo: la velocità relativa punta verso di te. È la regola che i marinai usano per capire se c’è rischio di collisione.'],
  ['Vuoi solo la distanza massima in piano con v₀. Che cosa dice la parabola di sicurezza?', 'Metti y = 0: x = v₀²/g. È la gittata a 45°, trovata senza derivare.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
