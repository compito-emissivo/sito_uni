/* Teoria del Blocco 8 di fisica · capitolo 9 (corpo rigido: rotolamento). Fonti: lezioni del prof (libro delle lezioni, cap. 22, p. 205-212), appunti di
 * Edoardo p. 26-27, scheda del capitolo 9, Tipler cap. 9. Testi, disegni ed esempi scritti da capo: gli esempi con "numeri inventati" non vengono dalle schede.
 * Verso di ω: positivo quello con cui il corpo rotola in avanti (v = ωR); il libro lo prende antiorario e scrive v = −Rω.
 * Ricalcoli in tests/teoria_fisica_b8_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, arco = T.arco, suolo = T.suolo, R = Math.PI / 180;
function ruota(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + C.mu + '" fill-opacity="0.15" stroke="' + C.mu + '" stroke-width="2"/>'; }

function figSomma() {
 var y = 88, r = 34, f = function (x, a, b, c, t) { var k = function (v, dy, col) { return v ? F(x, y + dy, x + v, y + dy, col) : P(x, y + dy, 5, C.ok); }; return ruota(x, y, r) + k(a, -r, C.p) + k(b, 0, C.p) + k(c, r, C.p) + s(x, 26, t, { a: 'middle', b: 1 }); };
 return T.svg(330, 176, 'Ruota che rotola come somma di due moti: tutti i punti avanti a v, più la rotazione; in alto viene 2v, al centro v, a terra zero.', f(46, 30, 30, 30, 'avanza') + f(152, 30, 0, -30, 'gira') + f(252, 60, 30, 0, 'rotola') + s(98, 94, '+', { a: 'middle', b: 1 }) + s(204, 94, '=', { a: 'middle', b: 1 }) + s(290, 46, '2v', { c: C.p, b: 1 }) + s(292, 94, 'v', { c: C.p, b: 1 }) + s(252, 148, 'fermo', { a: 'middle', c: C.ok, b: 1 }) + s(165, 170, 'velocità in alto, al centro, a terra', { a: 'middle' }));
}
function figPiano() {
 var q = 25 * R, u = [Math.cos(q), Math.sin(q)], n = [Math.sin(q), -Math.cos(q)], a = [30, 40], b = [30 + 270 * u[0], 40 + 270 * u[1]], p = [a[0] + 120 * u[0], a[1] + 120 * u[1]], r = 32, c = [p[0] + r * n[0], p[1] + r * n[1]];
 return T.svg(330, 190, 'Corpo tondo su un piano inclinato: il peso dal centro, la normale e l’attrito dal punto di contatto; l’attrito punta in salita.', L(a[0], a[1], b[0], b[1], C.mu, 0, 4) + ruota(c[0], c[1], r) + F(c[0], c[1], c[0], c[1] + 84, C.s) + F(p[0], p[1], p[0] - 58 * u[0], p[1] - 58 * u[1], C.ok) + F(p[0], p[1], p[0] + 78 * n[0], p[1] + 78 * n[1], C.d) + F(c[0] + 48 * u[0], c[1] + 48 * u[1], c[0] + 96 * u[0], c[1] + 96 * u[1], C.p) + P(p[0], p[1], 4, C.tx) + P(c[0], c[1], 3, C.tx) + s(c[0] + 10, c[1] + 82, 'mg', { c: C.s, b: 1 }) + s(p[0] - 62 * u[0] + 2, p[1] - 58 * u[1] + 28, 'f', { a: 'end', c: C.ok, b: 1 }) + s(p[0] + 78 * n[0] + 10, p[1] + 78 * n[1] + 6, 'N', { c: C.d, b: 1 }) + s(c[0] + 100 * u[0], c[1] + 96 * u[1] - 6, 'a', { c: C.p, b: 1 }) + s(20, 176, 'solo f fa girare', { c: C.ok }));
}
function figMobile() {
 var f = function (t, vp, v, w, alt) { return T.svg(190, 176, alt, ruota(80, 80, 36) + suolo(14, 176, 118) + F(80, 80, 80 + v, 80, C.p) + (vp ? F(80, 116, 80 + vp, 116, C.s) + P(80, 116, 4, C.s) : P(80, 116, 5, C.ok)) + s(80 + v + 6, 85, 'v', { c: C.p, b: 1 }) + s(80, 24, t, { a: 'middle', b: 1 }) + s(95, 150, vp ? 'contatto a V' : 'contatto fermo', { a: 'middle', c: vp ? C.s : C.ok }) + s(95, 170, w, { a: 'middle' })); };
 return [f('piano fermo', 0, 60, 'v = ωR', 'Piano fermo: il punto di contatto è fermo e il centro va a omega per R.'), f('piano che va a V', 34, 70, 'v − V = ωR', 'Piano mobile: il punto di contatto va come il piano, e omega per R è la velocità del centro rispetto al piano.')];
}
function figCamion() {
 return G({ h: 210, sx: 40, alt: 'Posizioni nel tempo viste dalla strada: il camion fa 4,2 metri in 2 secondi, la palla 1,2; la palla va avanti anche lei, ma resta indietro di 3 metri.', x: [0, 2.5, 't (s)'], y: [0, 4.9, 'x (m)'], tx: [[1, '1'], [2, '2']], ty: [[1.2, '1,2'], [4.2, '4,2']], curve: [{ f: function (t) { return 1.05 * t * t; }, da: 0, a: 2, c: C.s }, { f: function (t) { return 0.3 * t * t; }, da: 0, a: 2, c: C.p }], seg: [[2, 1.2, 2, 4.2, C.ok, 1]], punti: [[2, 4.2, C.s], [2, 1.2, C.p]], testi: [[0.75, 2.6, 'camion', { c: C.s }], [1.45, 0.22, 'palla', { c: C.p }], [2.06, 2.7, '3 m', { c: C.ok, b: 1 }]] });
}
function figBowling() {
 var t1 = 14 / (7 * 0.981);
 return G({ h: 215, sx: 40, alt: 'Palla lanciata senza rotazione: la velocità del centro scende da 7 a 5, omega per R sale da 0 a 5; a 2,04 secondi si incontrano e restano uguali.', x: [0, 3.6, 't (s)'], y: [0, 8.2, 'm/s'], tx: [[t1, '2,04']], ty: [[5, '5'], [7, '7']], curve: [{ f: function (t) { return 7 - 0.981 * t; }, da: 0, a: t1, c: C.p }, { f: function (t) { return 2.5 * 0.981 * t; }, da: 0, a: t1, c: C.d }, { f: function () { return 5; }, da: t1, a: 3.3, c: C.ok }], seg: [[t1, 0, t1, 5, C.mu, 1]], punti: [[t1, 5, C.tx]], testi: [[0.7, 6.9, 'v', { c: C.p, b: 1 }], [1.2, 2, 'ωR', { c: C.d, b: 1 }], [2.2, 5.6, 'rotola', { c: C.ok, b: 1 }], [0.35, 4.3, 'striscia', {}]] });
}
function figDischi() {
 var f = function (x, r, t) { return ruota(x, 92, r) + P(x, 92, 4, C.tx) + s(x, 92 + r + 38, t, { a: 'middle' }); };
 return T.svg(330, 200, 'Due dischi su assi fissi che si toccano: al contatto si scambiano forze di attrito opposte e girano in versi contrari.', f(92, 38, 'il primo rallenta') + f(190, 60, '') + s(236, 192, 'il secondo accelera', { a: 'middle' }) + F(129, 90, 129, 44, C.d) + F(131, 94, 131, 140, C.ok) + F(72, 70, 112, 70, C.p) + F(210, 50, 170, 50, C.p) + s(122, 40, 'f', { a: 'end', c: C.d, b: 1 }) + s(118, 142, 'f', { c: C.ok, a: 'end', b: 1 }) + s(262, 60, 'gli assi', {}) + s(262, 78, 'reggono:', {}) + s(262, 96, 'L cambia', { b: 1 }));
}
function figGiro() {
 var o = [96, 92], A = 72, r = 16, c = A - r;
 return [T.svg(190, 200, 'Giro della morte: la guida ha raggio R, ma il centro della sfera percorre un cerchio più piccolo, di raggio R meno r.', arco(o[0], o[1], A, 0, 360, C.mu, 0, 3) + arco(o[0], o[1], c, 0, 360, C.p, 1, 1.5) + ruota(o[0], o[1] - c, r) + ruota(o[0] + c, o[1], r) + P(o[0], o[1] - c, 3, C.p) + P(o[0] + c, o[1], 3, C.p) + P(o[0], o[1], 3, C.tx) + F(o[0], o[1], o[0] - c * 0.707, o[1] + c * 0.707, C.p) + s(o[0] + 2, o[1] + 28, 'R − r', { c: C.p, b: 1 }) + s(95, 190, 'dentro: R − r', { a: 'middle' })),
  T.svg(190, 200, 'Calotta: la sfera sta sopra, e il suo centro percorre un cerchio più grande, di raggio R più r.', arco(95, 158, 84, 0, 180, C.mu, 0, 3) + arco(95, 158, 100, 20, 160, C.p, 1, 1.5) + ruota(95 + 100 * Math.sin(35 * R), 158 - 100 * Math.cos(35 * R), 16) + P(95 + 100 * Math.sin(35 * R), 158 - 100 * Math.cos(35 * R), 3, C.p) + F(95, 158, 95 + 100 * Math.sin(35 * R), 158 - 100 * Math.cos(35 * R), C.p) + L(95, 158, 95, 76, C.tx, 1) + arco(95, 158, 34, 55, 90, C.s) + s(101, 114, 'θ', { c: C.s, b: 1 }) + s(88, 134, 'R + r', { a: 'end', c: C.p, b: 1 }) + P(95, 158, 3, C.tx) + s(95, 190, 'sopra: R + r', { a: 'middle' }))];
}
function figStacco() {
 return G({ h: 215, sx: 40, alt: 'Sfera che rotola giù da una calotta: la normale scende e si annulla a 54 gradi, l’attrito richiesto invece cresce.', x: [0, 66, 'θ (gradi)'], y: [0, 1.15, 'forza / mg'], tx: [[20, '20'], [42, '42'], [54, '54']], ty: [[0.5, '0,5'], [1, '1']], curve: [{ f: function (x) { return (17 * Math.cos(x * R) - 10) / 7; }, da: 0, a: 53.968, c: C.d }, { f: function (x) { return 2 / 7 * Math.sin(x * R); }, da: 0, a: 53.968, c: C.ok }], seg: [[41.8, 0, 41.8, 0.38, C.mu, 1]], punti: [[53.968, 0, C.tx]], testi: [[25, 0.88, 'N', { c: C.d, b: 1 }], [16, 0.16, 'f che serve', { c: C.ok, b: 1 }], [40, 0.6, 'N finisce', {}], [40, 0.5, 'prima di f', {}]] });
}
function figRocchetto() {
 var y = 92, A = 36, B = 18, f = function (x, q, t, d) { var c = Math.cos(q * R), n = Math.sin(q * R), p = [x + B * n, y + B * c], l = 54; return ruota(x, y, A) + ruota(x, y, B) + F(p[0], p[1], p[0] + l * c, p[1] - l * n, C.d) + L(p[0], p[1], p[0] - (q ? 32 : 0) * c, p[1] + (q ? 32 : 0) * n, C.mu, 1) + P(x, y + A, 5, C.ok) + s(x, 158, t, { a: 'middle', b: 1 }) + s(x, 178, d, { a: 'middle', c: C.p }); };
 return T.svg(330, 190, 'Rocchetto tirato dal filo con tre inclinazioni: filo basso, viene verso chi tira; filo diretto sul contatto, non rotola; filo più ripido, se ne va.', suolo(6, 324, 129) + f(50, 0, 'basso', 'ti segue') + f(158, 60, 'limite', 'non rotola') + f(268, 82, 'ripido', 'scappa'));
}
function figAuto() {
 return T.svg(330, 200, 'Auto a trazione posteriore che accelera: l’attrito sulle ruote dietro la spinge avanti, e il carico si sposta sulle ruote dietro.', suolo(10, 320, 130) + '<path d="M50 104 L54 76 L100 70 L126 46 L196 46 L222 72 L272 80 L276 104 Z" fill="' + C.mu + '" fill-opacity="0.15" stroke="' + C.mu + '" stroke-width="2"/>' + ruota(92, 108, 20) + ruota(232, 108, 20) + P(162, 84, 4, C.s) + F(162, 84, 162, 122, C.s) + F(92, 128, 146, 128, C.ok) + F(76, 180, 76, 134, C.d) + F(232, 164, 232, 134, C.d) + F(236, 28, 290, 28, C.p) + s(172, 118, 'mg', { c: C.s, b: 1 }) + s(118, 152, 'f', { a: 'middle', c: C.ok, b: 1 }) + s(86, 180, 'N dietro, grande', { c: C.d }) + s(242, 160, 'N davanti', { c: C.d }) + s(228, 33, 'a', { a: 'end', c: C.p, b: 1 }));
}

SITO.teoria('fisica', 'b8', {
'c9r': { filo: 'Nel blocco prima un corpo girava attorno a un asse. Qui l’asse si muove insieme al corpo: ruote, palle, rocchetti. Le leggi sono le stesse due, una per il centro e una per la rotazione. Di nuovo c’è una sola domanda, da farsi <b>sempre</b> per prima: il punto che tocca <b>striscia o no</b>? Libro, p. 205–212.' },

'c9-7': { domanda: 'Un’auto corre a 100 all’ora. Il pezzo di gomma che tocca l’asfalto, in quell’istante, a che velocità va?', pezzi: [
 ['p', 'Zero. Sembra assurdo, ma pensa all’impronta di uno pneumatico sulla neve: è nitida, non strisciata. Se la gomma si muovesse rispetto al terreno, l’impronta sarebbe una scia. È questo che vuol dire <b>rotolare senza strisciare</b>.'],
 ['h', 'Due moti sommati'],
 ['p', 'La ruota avanza (tutti i punti a v) e intanto gira (il bordo a ωR attorno al centro). In basso i due moti sono opposti: per avere zero devono essere uguali.'],
 ['fig', figSomma(), 'Avanzare più girare. A terra si cancellano, in cima si sommano.'],
 ['f', 'v = ωR &nbsp; a = αR', [['v, a', 'del <b>centro</b>'], ['ω, α', 'positivi nel verso in cui il corpo rotola in avanti'], ['ipotesi', 'piano <b>fermo</b>, nessuno strisciamento'], ['nel libro', 'ω positivo in senso antiorario: per questo a p. 206 c’è un meno']]],
 ['h', 'L’attrito che non consuma'],
 ['p', 'Il punto di contatto è fermo, quindi l’attrito è <b>statico</b>. Due conseguenze da tenere separate:'],
 ['ul', ['Non fa lavoro: agisce su un punto che ha velocità zero. L’energia meccanica si conserva.', 'Non vale μN: vale <b>quello che serve</b>, e lo trovi dalle equazioni. μN è solo il massimo.']],
 ['h', 'Il piano inclinato, una volta per tutte'],
 ['p', 'Scrivi il momento d’inerzia come I = k mR². Il numero k dice solo come è distribuita la massa, e un conto solo vale per tutti i corpi tondi.'],
 ['fig', figPiano(), 'Peso e normale passano per il centro: non lo fanno girare. Resta l’attrito.'],
 ['passi', 'Accelerazione e attrito', [['mg sin θ − f = ma', 'il centro, lungo il piano'], ['fR = k mR² α', 'la rotazione attorno al centro'], ['f = k ma', 'con α = a/R, il raggio se ne va'], ['a = g sin θ/(1 + k)', 'sostituisci f nella prima'], ['f = mg sin θ · k/(1 + k)', 'rimetti a dentro f'], ['μ ≥ tan θ · k/(1 + k)', 'da f ≤ μN, con N = mg cos θ']]],
 ['tab', ['Corpo', 'k', 'a / (g sin θ)', 'μ minimo / tan θ'], [['sfera piena', '2/5', '5/7', '2/7'], ['cilindro pieno', '1/2', '2/3', '1/3'], ['guscio sferico', '2/3', '3/5', '2/5'], ['anello, tubo', '1', '1/2', '1/2']]],
 ['p', 'Massa e raggio non compaiono. Chi ha k grande spende più energia per girare, quindi va più piano e ha bisogno di più attrito.'],
 ['es', 'la pallina da ping-pong (numeri inventati)', 'Guscio sferico su una rampa di 20° lunga 2 m, da fermo. Accelerazione, velocità in fondo, attrito che serve? (sin 20° = 0,342, tan 20° = 0,364)', [
  'a = 0,6 · 9,81 · 0,342 = 2,013 m/s².',
  'v = √(2 · 2,013 · 2) = 2,84 m/s.',
  'μ minimo: 0,4 · 0,364 = 0,146.'],
  'Se μ è almeno 0,146 rotola. Se è meno, striscia e i primi due numeri non valgono.'],
 ['h', 'Da che parte punta l’attrito?'],
 ['p', 'Non c’è una regola tipo «sempre indietro». Tira un cilindro pieno su un piano orizzontale con una forza F, prima dall’asse e poi da un filo che esce in cima.'],
 ['tab', ['Dove tiri', 'a', 'attrito'], [['dall’asse', '2F/(3m)', 'F/3, indietro'], ['dalla cima', '4F/(3m)', 'F/3, <b>in avanti</b>']]],
 ['p', 'Dalla cima la forza fa girare il cilindro più di quanto lo faccia avanzare: il fondo scapperebbe indietro e l’attrito lo tiene spingendo avanti. In pratica: <b>scegli un verso a caso</b>. Se f viene negativo, punta dall’altra parte. Con l’attrito statico puoi, con quello dinamico no.'],
 ['h', 'Se l’attrito non basta'],
 ['p', 'Allora f = μ_{d}N, e v = ωR <b>non vale più</b>. Sul piano inclinato: a = g(sin θ − μ_{d} cos θ), α = μ_{d}g cos θ/(kR). Due moti separati. Il metodo è: supponi che rotoli, trovi f, controlli f ≤ μ_{s}N. Se il controllo fallisce rifai i conti.'],
 ['idea', 'Rotola: conosci il vincolo e f è incognito. Striscia: conosci f e il vincolo non c’è.'],
 ['err', 'Scrivere f = μN mentre il corpo rotola. Usi un’equazione falsa e il risultato sembra pure sensato.'],
 ['ricorda', ['Perché il punto di contatto è fermo e quello in alto va a 2v.', 'Perché l’attrito statico non fa lavoro.', 'Il conto sul piano inclinato con k.', 'Il μ minimo e da dove viene.', 'Che cosa cambia se striscia.']],
 ['prova', [
  ['Un punto a metà raggio, quando passa in basso: velocità?', 'v − ωR/2 = v/2, in avanti.'],
  ['Il piano è liscio e il corpo parte da fermo. Rotola?', 'No: niente attrito, niente momento. Scivola con a = g sin θ senza girare.'],
  ['Su un piano orizzontale una palla rotola a velocità costante. Quanto vale l’attrito?', 'Zero: né il centro né la rotazione accelerano.']]]
] },

'c9-8': { domanda: 'Una palla è ferma sul cassone di un camion senza sponde. Il camion parte: la palla va avanti o indietro?', pezzi: [
 ['p', 'Tutte e due, dipende da chi guarda. Per l’autista rotola <b>indietro</b> e cade. Per chi sta sul marciapiede va <b>avanti</b>, solo più piano del camion. Gli esercizi su slitte e cunei sono questa scena: basta non mescolare i due punti di vista.'],
 ['h', 'Il vincolo giusto'],
 ['p', 'Rotolare vuol dire che il punto di contatto non striscia <b>sulla superficie</b>. Se la superficie si muove a V, il punto di contatto va a V anche lui.'],
 ['f', 'v − V = ωR &nbsp; a − A = αR', [['v, a', 'del centro, viste da <b>terra</b>'], ['V, A', 'della superficie, viste da terra'], ['v − V', 'velocità del centro <b>rispetto</b> alla superficie'], ['segni', 'ω positivo se rotola in avanti rispetto alla superficie']]],
 ['fig', figMobile(), 'La formula v = ωR è il caso particolare V = 0.'],
 ['h', 'La palla sul camion'],
 ['passi', 'Superficie che accelera ad A, corpo con I = k mR²', [['f = ma', 'l’unica forza orizzontale sulla palla: punta in avanti'], ['−fR = k mR² α', 'l’attrito in basso, spingendo avanti, la fa girare all’indietro'], ['αR = −a/k', 'dalle prime due'], ['a + a/k = A', 'nel vincolo a − αR = A'], ['a = A · k/(1 + k)', 'per la sfera piena: 2A/7']]],
 ['es', 'quanto ci mette a cadere (numeri inventati)', 'Il camion parte con A = 2,1 m/s². La palla è una sfera piena, a 3 m dal bordo posteriore.', [
  'Palla da terra: a = 2 · 2,1/7 = 0,6 m/s².',
  'Rispetto al camion: 0,6 − 2,1 = −1,5 m/s², indietro.',
  'Tempo: √(2 · 3/1,5) = 2 s.',
  'Strada fatta da terra: 0,5 · 0,6 · 2² = 1,2 m, in avanti.'],
  'Cade dopo 2 s, 1,2 m <b>più avanti</b> di dov’era.'],
 ['fig', figCamion(), 'Vista dalla strada: vanno avanti tutti e due. I 3 m sono la distanza fra loro.'],
 ['h', 'Se la superficie è libera'],
 ['p', 'Spesso A non è dato: la slitta ha massa M, scivola su un piano liscio e la tiri con F. Per la terza legge riceve −f. Sommando le due equazioni l’attrito sparisce:'],
 ['f', 'F = MA + ma', [['perché', 'f è <b>interna</b> al sistema slitta + corpo'], ['con la sfera', 'a = 2A/7, quindi F = (M + 2m/7) A'], ['come leggerla', 'la sfera «pesa» sulla slitta solo per 2/7 della sua massa']]],
 ['es', 'slitta e sfera (numeri inventati)', 'M = 3 kg, m = 7 kg, F = 10 N.', [
  'Massa che la slitta sente: 3 + 2 · 7/7 = 5 kg.',
  'A = 10/5 = 2 m/s².',
  'a = 2 · 2/7 = 0,571 m/s².',
  'Controllo: 3 · 2 + 7 · 0,571 = 10 N.'],
  'La slitta va a 2, la sfera a 0,571. Il controllo sulla somma costa una riga: fallo sempre.'],
 ['h', 'Con energia e quantità di moto'],
 ['p', 'L’attrito qui fa lavoro sulla palla, perché il punto di contatto si muove. Ma sulla slitta fa il lavoro <b>opposto</b>: stessa velocità, forza contraria. Il totale è zero, quindi l’energia del sistema si conserva ancora. E se il pavimento è liscio si conserva la quantità di moto <b>orizzontale</b>.'],
 ['es', 'la rampa che scappa (numeri inventati)', 'Una sfera piena (1 kg) scende rotolando per 0,5 m lungo una rampa da 3 kg, libera su un piano liscio, e arriva sul tratto orizzontale. Tutto parte da fermo.', [
  'Quantità di moto: mv = MV, quindi V = v/3 all’indietro.',
  'Velocità relativa: ωR = v + V = 4v/3.',
  'Energia: mgh = ½mv² + ½MV² + ⅕m(4v/3)².',
  'Con i numeri: 4,905 = 1,022 v², quindi v = 2,19 m/s.',
  'V = 2,19/3 = 0,73 m/s.'],
  'Nel pezzo di rotazione va la velocità <b>relativa</b>, in quelli di traslazione le velocità da terra.'],
 ['h', 'I rulli'],
 ['p', 'Una tavola appoggiata su rulli che rotolano a terra non striscia sulla loro cima. La cima va al doppio del centro, quindi la tavola va al <b>doppio</b> dei rulli: se avanza di 2 m, i rulli avanzano di 1 e restano indietro.'],
 ['h', 'Mettersi sulla slitta'],
 ['p', 'Nel riferimento della slitta torna v = ωR, ma a ogni corpo devi aggiungere la forza apparente −mA, nel suo centro. È comodo quando A è <b>noto</b>. Se A è incognito il conto resta lo stesso, solo scritto diversamente.'],
 ['err', 'Usare a = αR con a vista da terra mentre la slitta si muove. È l’errore di questa pagina, e non te ne accorgi dalle unità.'],
 ['ricorda', ['Il vincolo con la superficie mobile e che cosa è relativo.', 'La palla sul camion: da terra e dal camion.', 'Perché f sparisce sommando le equazioni.', 'Quando si conservano energia e quantità di moto orizzontale.', 'La tavola sui rulli.']],
 ['prova', [
  ['Il camion si muove a velocità costante e la palla è ferma sul cassone. Rotola?', 'No: A = 0, quindi a = 0. Resta dov’è.'],
  ['Al posto della sfera c’è un tubo sottile. Che accelerazione ha da terra?', 'k = 1: metà di quella del camion.'],
  ['Slitta e cilindro scendono liberi su un piano inclinato liscio. Il cilindro gira?', 'No: scenderebbero uguali anche senza toccarsi, quindi l’attrito fra loro è zero.']]]
] },

'c9-9': { domanda: 'Una palla da bowling parte scivolando e dopo un po’ rotola, senza che nessuno la tocchi. Chi l’ha fatta girare?', pezzi: [
 ['p', 'L’attrito, che fa due lavori insieme. Punta all’indietro, quindi <b>frena</b> il centro. Agisce in basso, quindi <b>fa girare</b> la palla. Una velocità scende, l’altra sale. Quando si incontrano la palla non striscia più e l’attrito dinamico si spegne.'],
 ['h', 'Prima di tutto: il verso'],
 ['p', 'L’attrito dinamico va <b>contro lo strisciamento del punto di contatto</b>, non contro il moto della palla. Quel punto va a u = v − ωR.'],
 ['tab', ['Situazione', 'u', 'attrito'], [['lanciata senza giro', 'avanti', 'indietro: frena e fa girare'], ['sgommata, gira troppo', 'indietro', '<b>avanti</b>: accelera e frena il giro'], ['effetto all’indietro', 'avanti, forte', 'indietro: frena tutti e due']]],
 ['h', 'Le equazioni'],
 ['passi', 'Palla lanciata a v₀ senza rotazione, su piano fermo', [['v = v₀ − μgt', 'ma = −μmg'], ['ωR = μgt/k', 'k mR² α = μmgR'], ['v = ωR', 'è la condizione di <b>fine</b>, non un vincolo valido da subito'], ['t = v₀ k/(μg(1 + k))', 'risolvi per t'], ['v = v₀/(1 + k)', 'velocità finale: μ non c’è']]],
 ['fig', figBowling(), 'Sfera, v₀ = 7 m/s, μ = 0,1. Dopo l’incontro le due velocità restano uguali.'],
 ['es', 'i numeri del grafico (numeri inventati)', 'Sfera piena, v₀ = 7 m/s, μ = 0,1. Quanto striscia e quanta energia perde?', [
  'Velocità finale: 5 · 7/7 = 5 m/s.',
  'Tempo: (7 − 5)/0,981 = 2,04 s.',
  'Spazio: velocità media 6, quindi 6 · 2,04 = 12,2 m.',
  'Energia per ogni kg, prima: 0,5 · 7² = 24,5 J.',
  'Dopo, con la rotazione: 0,7 · 5² = 17,5 J.'],
  'Perde 7 J per kg, i 2/7 del totale. Con un altro μ cambiano tempo e spazio, <b>non</b> la velocità finale né l’energia persa.'],
 ['h', 'La scorciatoia'],
 ['p', 'Perché μ sparisce? Guarda i momenti rispetto a un punto fisso <b>sul pavimento</b>, lungo la linea del moto. L’attrito passa per quel punto: braccio zero. Peso e normale si annullano fra loro. Quindi il momento angolare si conserva.'],
 ['f', 'mv₀R + Iω₀ = mvR + Iω', [['alla fine', 'v = ωR'], ['risultato', 'v = (v₀ + k ω₀R)/(1 + k)'], ['ω₀', 'con il segno: negativo se gira all’indietro'], ['ipotesi', 'piano fermo e orizzontale']]],
 ['p', 'Con ω₀ molto negativo v viene negativa: la palla <b>torna indietro</b>. Per una sfera succede se gira all’indietro con ωR più grande di 2,5 v₀.'],
 ['h', 'Il colpo al biliardo'],
 ['p', 'La stecca dà un colpo orizzontale J a un’altezza b sopra il centro. Il colpo dà mv₀ = J e Iω₀ = Jb. La palla rotola subito, senza strisciare, se ω₀R = v₀:'],
 ['f', 'b = kR = ' + fr('2', '5') + ' R', [['da terra', '7R/5 = 1,4 R'], ['più in basso', 'gira troppo poco: l’attrito la frena'], ['più in alto', 'gira troppo: l’attrito la spinge avanti'], ['ipotesi', 'colpo così breve che l’attrito durante l’urto non conta']]],
 ['h', 'Due dischi che si toccano'],
 ['p', 'Un disco che gira viene accostato a uno fermo. Gli <b>assi sono fissi</b> e paralleli. Strisciano finché i bordi hanno la stessa velocità: ω₁R₁ = ω₂R₂, con versi opposti.'],
 ['fig', figDischi(), 'La forza è la stessa sui due dischi, ma i raggi no: i momenti sono diversi.'],
 ['es', 'ruota piccola e ruota grande (numeri inventati)', 'I₁ = 0,01 e R₁ = 0,1 m, gira a 60 rad/s. I₂ = 0,08 e R₂ = 0,2 m, ferma.', [
  'Stessa f per lo stesso tempo: I₁(60 − ω₁)/R₁ = I₂ω₂/R₂.',
  'Con i numeri: 0,1(60 − ω₁) = 0,4 ω₂.',
  'Bordi uguali: ω₂ = ω₁/2.',
  'Quindi 6 = 0,3 ω₁, cioè ω₁ = 6/0,3 = 20 rad/s e ω₂ = 10 rad/s.'],
  'Momento angolare totale: prima 0,6; dopo 0,2 − 0,8 = −0,6. Ha cambiato segno. Non si conserva perché <b>gli assi spingono</b>.'],
 ['p', 'Diverso il caso di due dischi sullo <b>stesso</b> asse, uno appoggiato sull’altro: lì l’attrito dà momenti interni uguali e opposti, L si conserva e finiscono con la stessa ω.'],
 ['err', 'Usare la conservazione dell’energia mentre striscia. Il punto di contatto scivola, l’attrito dinamico consuma: vale solo prima e dopo, mai attraverso.'],
 ['ricorda', ['Verso dell’attrito dal segno di v − ωR.', 'Le due rette v e ωR e la condizione di fine.', 'Perché la velocità finale non dipende da μ.', 'Dove colpire la palla da biliardo.', 'Quando L si conserva e quando no, con due dischi.']],
 ['prova', [
  ['Appoggi a terra un tubo sottile che gira a ω₀, fermo di centro. Velocità finale?', 'k = 1 e v₀ = 0: v = ω₀R/2.'],
  ['Raddoppi μ. Che cosa succede a tempo e velocità finale?', 'Il tempo si dimezza, la velocità finale resta uguale.'],
  ['Un cilindro pieno lanciato senza giro: che frazione di energia perde?', 'Gli resta ¾m(2v₀/3)² = mv₀²/3 su mv₀²/2: perde 1/3.']]]
] },

'c9-10': { domanda: 'Una biglia che rotola e un cubetto di ghiaccio che scivola scendono dalla stessa altezza e saltano giù dal tavolo. Chi atterra più lontano?', pezzi: [
 ['p', 'Il ghiaccio. Partono con la stessa energia per kg, ma la biglia ne ha messa una parte a <b>girare</b>, e quella parte non la porta più lontano. Tutta questa pagina è un bilancio con due voci.'],
 ['h', 'Il bilancio'],
 ['f', 'K = ½mv² + ½Iω² = ½(1 + k) mv²', [['v', 'velocità del <b>centro</b>'], ['ω = v/r', 'se rotola su una superficie ferma'], ['sfera', '7mv²/10'], ['cilindro', '3mv²/4'], ['scendendo di h da fermo', 'v² = 2gh/(1 + k)']]],
 ['p', 'Puoi usarlo perché l’attrito statico non fa lavoro. E h è di quanto scende il <b>centro</b>, non il punto di contatto.'],
 ['es', 'il salto dal tavolo (numeri inventati)', 'Rampa che fa scendere il centro di 0,7 m, poi un tratto orizzontale e un salto di 0,8 m.', [
  'Biglia: v² = 10 · 9,81 · 0,7/7 = 9,81, quindi v = 3,13 m/s.',
  'Ghiaccio: v = √(2 · 9,81 · 0,7) = 3,71 m/s.',
  'Volo: √(2 · 0,8/9,81) = 0,404 s per tutti e due.',
  'Biglia: 3,132 · 0,4039 = 1,26 m.',
  'Ghiaccio: 3,706 · 0,4039 = 1,50 m.'],
  '1,26 m contro 1,50 m.'],
 ['p', 'In volo nessuno può cambiare ω: il peso passa per il centro. L’energia di rotazione resta <b>congelata</b>. Per questo una sfera che esce da una guida che finisce in verticale non torna alla quota di partenza: risale sopra il bordo solo per i 5/7 di quello che era scesa fino al bordo.'],
 ['h', 'Il cerchio giusto'],
 ['p', 'Quando la guida è curva, il centro non percorre la guida: sta sempre a distanza r da lei. Il raggio da mettere in v²/ρ è quello del cerchio del <b>centro</b>.'],
 ['fig', figGiro(), 'Dentro la guida il cerchio si restringe, sopra la calotta si allarga.'],
 ['h', 'Il giro della morte'],
 ['passi', 'Altezza minima, con ρ = R − r', [['mg + N = mv²/ρ', 'in cima, tutto punta verso il centro'], ['v² ≥ gρ', 'perché N non può essere negativa'], ['mg(h − 2ρ) = ½(1 + k) mv²', 'energia, h dal punto più basso del centro'], ['h ≥ 2ρ + ½(1 + k)ρ', 'sostituisci']]],
 ['tab', ['Corpo', 'h minima'], [['scivola (k = 0)', '2,5 ρ'], ['sfera piena', '2,7 ρ'], ['cilindro pieno', '2,75 ρ'], ['anello', '3 ρ']]],
 ['es', 'cilindro nel giro (numeri inventati)', 'R = 0,45 m, r = 0,05 m, cilindro pieno.', [
  'ρ = 0,45 − 0,05 = 0,40 m.',
  'h = 2,75 · 0,40 = 1,10 m.',
  'In fondo: v²/(gρ) = 2 · 1,10/(1,5 · 0,40) = 3,67.',
  'Normale in fondo: 1 + 3,67 = 4,67 volte il peso.'],
  '1,10 m, misurati dal centro del cilindro.'],
 ['h', 'Lo stacco dalla calotta'],
 ['passi', 'Da ferma in cima, con ρ = R + r', [['v² = 2gρ(1 − cos θ)/(1 + k)', 'energia'], ['mg cos θ − N = mv²/ρ', 'verso il centro'], ['g cos θ = v²/ρ', 'stacco: N = 0'], ['cos θ = 2/(3 + k)', 'metti insieme']]],
 ['p', 'Punto che scivola: cos θ = 2/3, cioè 48,2°. Sfera piena: cos θ = 10/17, cioè 54,0°. Chi rotola è più lento, quindi resta attaccato più a lungo.'],
 ['fig', figStacco(), 'Sfera piena. Con μ = 0,5 comincia a strisciare a circa 42°, ben prima dello stacco.'],
 ['p', 'Una cosa che gli esercizi di solito non dicono. Per rotolare serve f = mg sin θ · k/(1 + k), che cresce, mentre N va a zero. Con <b>qualunque</b> μ finito il corpo comincia a strisciare prima di staccarsi. «Rotola fino allo stacco» è un’ipotesi del testo: accettala, ma sappi che è un’ideale.'],
 ['h', 'Passare su uno spigolo'],
 ['p', 'Un cilindro che arriva al bordo di un gradino o di una discesa ruota attorno allo spigolo: il centro fa un arco di raggio R. Resta appoggiato finché mv²/R non supera mg cos θ. La condizione peggiore è alla <b>fine</b> dell’arco: lì v è massima e cos θ minimo.'],
 ['err', 'Usare R al posto di R − r (o di R + r), e misurare h dal pavimento invece che dal centro. Se r è «trascurabile» non cambia niente; se il testo ti dà r, cambia.'],
 ['ricorda', ['K con k, e v² dopo una discesa h.', 'Che cosa succede a ω durante il volo.', 'Il raggio del cerchio del centro, dentro e sopra.', 'I passi del giro della morte.', 'I passi dello stacco e l’ipotesi nascosta.']],
 ['prova', [
  ['Un cilindro pieno rotola a 4 m/s e sale su una rampa senza strisciare. Di quanto sale il centro?', '¾v²/g = 12/9,81 = 1,22 m.'],
  ['Lo stesso cilindro trova una rampa perfettamente liscia. Sale di più o di meno?', 'Di meno: ω non può calare, resta energia nel giro. Sale di v²/2g = 0,82 m.'],
  ['Un anello sulla calotta: a che angolo si stacca, se rotola sempre?', 'cos θ = 2/4: 60°.']]]
] },

'c9-11': { domanda: 'Un rocchetto è finito sotto il letto e hai in mano il capo del filo. Tiri: ti viene incontro o scappa?', pezzi: [
 ['p', 'Dipende da <b>quanto alzi la mano</b>. Filo basso: viene verso di te. Filo ripido: scappa. Provaci davvero, è l’esercizio più facile da verificare di tutto il corso.'],
 ['h', 'Il polo furbo: il punto di contatto'],
 ['p', 'Sul contatto agiscono normale e attrito, cioè proprio le forze che non conosci. Se prendi i momenti <b>rispetto a quel punto</b>, spariscono tutte e due. Resta la forza che tiri tu.'],
 ['f', 'τ_{P} = I_{P} α &nbsp; I_{P} = (1 + k) mR²', [['P', 'punto di contatto'], ['I_{P}', 'Huygens-Steiner: k mR² + mR²'], ['ipotesi', 'corpo tondo con il baricentro nel centro, che <b>rotola</b> su un piano fermo'], ['non vale', 'se striscia, se il piano si muove, se il baricentro è spostato']]],
 ['h', 'Il rocchetto'],
 ['p', 'Il filo esce dal basso del cilindro interno, raggio r; le ruote hanno raggio R; tiri con un angolo θ sopra l’orizzontale. Guarda dove passa la <b>retta</b> del filo rispetto a P.'],
 ['fig', figRocchetto(), 'Il punto in basso è P. Nel caso limite la retta del filo passa proprio di lì: momento zero.'],
 ['passi', 'Verso e accelerazione', [['τ_{P} = F(R cos θ − r)', 'momento del filo rispetto a P'], ['a = ' + fr('F(cos θ − r/R)', 'm(1 + k)'), 'dividi per I_{P} e usa a = αR'], ['cos θ = r/R', 'caso limite: a = 0']]],
 ['es', 'il rocchetto vero (numeri inventati)', 'R = 6 cm, r = 3 cm, m = 0,4 kg, k = 0,5. Tiri in orizzontale con 1,2 N.', [
  'Angolo limite: cos θ = 3/6 = 0,5, cioè 60°.',
  'a = 1,2 · (1 − 0,5)/(0,4 · 1,5) = 1 m/s², verso di te.',
  'Attrito: 1,2 − 0,4 · 1 = 0,8 N, all’indietro.',
  'Peso: 0,4 · 9,81 = 3,924 N, quindi μ almeno 0,8/3,924 = 0,204.'],
  'Viene verso di te e intanto <b>avvolge</b> il filo: il rocchetto è più veloce della tua mano.'],
 ['p', 'Al limite, a 60°, non rotola: resta fermo, e se tiri abbastanza forte striscia. Ricorda che il filo inclinato alleggerisce: N = mg − F sin θ.'],
 ['h', 'Può stare fermo su una discesa?'],
 ['p', 'Un cilindro omogeneo no, mai: il peso ha sempre un braccio rispetto a P e nessuno lo contrasta. Serve qualcosa in più.'],
 ['ul', ['<b>Un filo</b> legato a monte: momenti rispetto a P per trovare la tensione, poi le forze lungo il piano per trovare f, infine f ≤ μN.', '<b>Il baricentro spostato</b> di d dal centro: sta fermo se il baricentro è sulla verticale di P.']],
 ['es', 'il cilindro zavorrato (numeri inventati)', 'R = 8 cm, baricentro a d = 2 cm dal centro. Fino a che pendenza può stare fermo?', [
  'Dal centro alla verticale di P ci sono, in orizzontale, R sin θ.',
  'Il baricentro ci arriva solo se R sin θ ≤ d.',
  'sin θ = 2/8 = 0,25, cioè 14,5°.',
  'In più non deve scivolare: μ ≥ tan θ = 0,258.'],
  '14,5° al massimo, e solo con μ almeno 0,258. Sono due condizioni diverse: controllale entrambe.'],
 ['h', 'L’auto: chi la spinge?'],
 ['p', 'Il motore fa girare le ruote, ma non spinge l’auto: è una forza interna. In avanti la spinge l’<b>attrito statico</b> della strada sulle ruote motrici. Per questo sul ghiaccio non parti, con qualunque motore.'],
 ['fig', figAuto(), 'In accelerazione il carico si sposta dietro: è lì che conviene avere la trazione.'],
 ['f', 'a_{dietro} = ' + fr('μ g c', 'L − μh') + ' &nbsp; a_{davanti} = ' + fr('μ g d', 'L + μh'), [['L', 'distanza fra gli assi'], ['h', 'altezza del baricentro'], ['c, d', 'distanza orizzontale del baricentro dall’asse davanti e da quello dietro'], ['ipotesi', 'strada piana, ruote leggere, motrici al limite dell’aderenza, tutte a terra']]],
 ['p', 'Vengono da tre righe: f = ma, N₁ + N₂ = mg e i momenti rispetto al <b>centro di massa</b>, perché l’auto accelera.'],
 ['es', 'dietro o davanti? (numeri inventati)', 'L = 2,5 m, baricentro a metà, h = 0,5 m, μ = 0,8.', [
  'Dietro: 0,8 · 9,81 · 1,25/(2,5 − 0,4) = 4,67 m/s².',
  'Davanti: 0,8 · 9,81 · 1,25/(2,5 + 0,4) = 3,38 m/s².',
  'Tutte e quattro: 0,8 · 9,81 = 7,85 m/s².'],
  'La stessa auto, solo cambiando le ruote motrici.'],
 ['h', 'Freni e potenza'],
 ['p', 'Le ruote girano, quindi contano di più della loro massa. Con quattro ruote di massa m e corpo M: K = ½[M + 4m(1 + k)]v². Chiama M* la parentesi. Finché le ruote rotolano, l’energia la consumano i <b>freni</b>, non la strada.'],
 ['tab', ['Che cosa è costante', 'v nel tempo', 'si ferma?'], [['momento dei freni', 'cala dritta', 'sì'], ['potenza P', 'v² cala dritta', 'sì, in M*v₀²/(2P)'], ['momento ∝ v', 'esponenziale', 'mai del tutto, ma in uno <b>spazio</b> finito']]],
 ['err', 'Usare τ = I_{P}α mentre il corpo striscia o su una slitta che accelera. In quei casi torna al centro di massa: funziona sempre.'],
 ['ricorda', ['Perché P è un polo comodo e quando si può usare.', 'Il rocchetto e la retta che passa per P.', 'Le due condizioni del cilindro zavorrato.', 'Chi spinge un’auto e perché il carico si sposta.', 'La massa in più dovuta alle ruote.']],
 ['prova', [
  ['Il filo esce dalla cima del cilindro interno e tiri in orizzontale. Da che parte va?', 'Verso di te: braccio R + r, sempre dalla stessa parte.'],
  ['Freni e le ruote si bloccano. Dove finisce l’energia?', 'Fra gomme e asfalto: strisciano, l’attrito è dinamico.'],
  ['Corpo da 1000 kg e quattro ruote a disco pieno da 15 kg: quanto vale M*?', '1000 + 4 · 15 · 1,5 = 1090 kg.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
