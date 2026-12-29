/* Teoria del Blocco 3 di fisica · capitolo 4 (le leggi di Newton). Fonti: lezioni del prof (libro delle lezioni, p. 74-96) per ordine, simboli e
 * taglio; appunti di Edoardo p. 11-14; Tipler cap. 4 per completare. Testi, disegni ed esempi sono scritti da capo: gli esempi con "numeri
 * inventati" non vengono dalle schede. Ogni risultato è ricalcolato in tests/teoria_fisica_b3_test.js. */
(function (g) {
'use strict';
if (!g.TEORIA) return;
var T = g.TEORIA, V = T.vet, fr = T.fr, s = T.scritta, C = T.C, G = T.grafico, L = T.linea, F = T.freccia, P = T.palla, Q = T.riq, arco = T.arco, R = Math.PI / 180;
var intg = function (a, b) { return '∫<sub>' + a + '</sub><sup>' + b + '</sup> '; }, SF = 'Σ' + V('F');
var suolo = function (x1, x2, y) { return L(x1, y, x2, y, C.mu, 0, 3); }, cassa = function (x, y, w, h, t) { return Q(x, y, w, h, { c: C.tx, f: C.mu, op: 0.25 }) + (t ? s(x + w / 2, y + h / 2 + 5, t, { a: 'middle' }) : ''); };

function figCarrello() {
 return [G({ w: 200, h: 180, titolo: 'da terra', alt: 'Velocità del disco vista da terra: una retta orizzontale, costante.', x: [0, 5, 't'], y: [-4, 5, 'v_x'], curve: [{ f: function () { return 2; }, da: 0, a: 4.4 }], seg: [[0, 0, 4.8, 0, C.mu, 1]], testi: [[1.2, 2.7, 'costante', {}]] }),
  G({ w: 200, h: 180, titolo: 'dal carrello', alt: 'La stessa velocità vista dal carrello che accelera: una retta che scende e diventa negativa.', x: [0, 5, 't'], y: [-4, 5, 'v′_x'], curve: [{ f: function (t) { return 2 - 1.2 * t; }, da: 0, a: 4.4, c: C.s }], seg: [[0, 0, 4.8, 0, C.mu, 1]], testi: [[2.1, 1.5, 'v_0 − At', { c: C.s }]] })];
}
function figLampada() {
 var x = 182, y = 118;
 return T.svg(330, 220, 'Una lampada appesa a due cavi, uno a 30 gradi e uno a 60 gradi dal soffitto. Il cavo più ripido ha la tensione più lunga.', suolo(6, 320, 22) + L(x, y, x - 96 * Math.sqrt(3), y - 96, C.mu) + L(x, y, x + 96 / Math.sqrt(3), y - 96, C.mu) + F(x, y, x - 42 * Math.cos(30 * R), y - 42 * Math.sin(30 * R), C.p) + F(x, y, x + 73 * Math.cos(60 * R), y - 73 * Math.sin(60 * R), C.d) + F(x, y, x, y + 84, C.s) + P(x, y, 8, C.tx) +
  s(62, 40, '30°', { g: 13 }) + s(212, 42, '60°', { g: 13, a: 'middle' }) + s(x - 34, y - 32, 'T_1', { c: C.p, b: 1 }) + s(x + 40, y - 40, 'T_2', { c: C.d, b: 1 }) + s(x + 10, y + 80, 'mg', { c: C.s, b: 1 }));
}
function figVersi() {
 var riga = function (y, v, f, t) { return cassa(20, y, 34, 24) + F(58, y + 7, 58 + v, y + 7, C.p) + (f > 0 ? F(58, y + 19, 58 + f, y + 19, C.d) : F(17, y + 19, 17 + f, y + 19, C.d)) + s(134, y + 17, t, {}); };
 return T.svg(330, 170, 'Tre casse che si muovono verso destra: con la forza verso destra accelera, con la forza verso sinistra rallenta, senza forza continua uguale.', s(60, 18, 'v', { c: C.p, b: 1 }) + s(90, 18, 'forza totale', { c: C.d, b: 1 }) + riga(36, 44, 38, 'concordi: accelera') + s(134, 100, 'opposte: rallenta', {}) + cassa(44, 83, 34, 24) + F(82, 90, 124, 90, C.p) + F(41, 102, 8, 102, C.d) + cassa(20, 130, 34, 24) + F(58, 142, 102, 142, C.p) + s(134, 147, 'zero: continua uguale', {}));
}
function figImpulso() {
 return G({ h: 210, sx: 48, alt: 'Forza di un calcio in funzione del tempo: un triangolo largo 10 millisecondi e alto 2000 newton. L’area è l’impulso.', x: [0, 13, 't (ms)'], y: [0, 2500, 'F (N)'], tx: [[5, '5'], [10, '10']], ty: [[2000, '2000']], aree: [{ f: function (t) { return t < 5 ? 400 * t : 400 * (10 - t); }, da: 0, a: 10, c: C.d }], seg: [[0, 0, 5, 2000, C.d], [5, 2000, 10, 0, C.d], [0, 2000, 5, 2000, C.mu, 1]], testi: [[5, 700, 'area = 10 N·s', { a: 'middle' }]] });
}
function figAscensore() {
 var asc = function (t, n, a, d) { return T.svg(150, 200, d, s(75, 18, t, { a: 'middle', b: 1, g: 13 }) + Q(38, 34, 74, 132, { c: C.mu }) + cassa(60, 122, 30, 34) + L(50, 160, 100, 160, C.p, 0, 4) + F(75, 122, 75, 122 - n, C.p) + F(75, 140, 75, 188, C.d) + (a ? F(24, 100 + a, 24, 100 - a, C.s) + s(8, 106, 'a', { c: C.s, b: 1 }) : '') + s(84, 124 - n + 8, 'N', { c: C.p, b: 1 }) + s(84, 190, 'mg', { c: C.d, b: 1 })); };
 return [asc('fermo', 48, 0, 'Ascensore fermo: normale e peso hanno la stessa lunghezza.'), asc('a verso l’alto', 68, 24, 'Ascensore che accelera verso l’alto: la normale è più lunga del peso.'), asc('a verso il basso', 28, -24, 'Ascensore che accelera verso il basso: la normale è più corta del peso.')];
}
function figPiano() {
 var q = 25 * R, x = 170, y = 170 - (300 - 170) * Math.tan(q), cx = x - 17 * Math.sin(q), cy = y - 17 * Math.cos(q), W = 88, dx = Math.cos(q), dy = Math.sin(q), n = W * Math.cos(q), p = W * Math.sin(q);
 return T.svg(330, 215, 'Blocco su un piano inclinato di 25 gradi. La normale è perpendicolare al piano; il peso si scompone in una parte lungo il piano e una perpendicolare.', '<polygon points="22,170 300,170 22,' + (170 - 278 * Math.tan(q)).toFixed(1) + '" fill="' + C.mu + '" fill-opacity=".14" stroke="' + C.mu + '" stroke-width="2"/>' + '<g transform="rotate(25 ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')">' + cassa(cx - 22, cy - 17, 44, 34) + '</g>' +
  F(cx, cy, cx + n * Math.sin(q), cy - n * Math.cos(q), C.p) + F(cx, cy, cx, cy + W, C.d) + F(cx, cy, cx + p * dx, cy + p * dy, C.s) + F(cx, cy, cx - n * Math.sin(q), cy + n * Math.cos(q), C.s, 1) + arco(300, 170, 44, 155, 180, C.tx) + s(238, 165, 'θ', {}) +
  s(cx + n * Math.sin(q) + 8, cy - n * Math.cos(q) + 10, 'N', { c: C.p, b: 1 }) + s(cx + 6, cy + W + 4, 'mg', { c: C.d, b: 1 }) + s(cx + p * dx + 6, cy + p * dy - 6, 'mg sin θ', { c: C.s, g: 13 }) + s(cx - n * Math.sin(q) - 10, cy + n * Math.cos(q) - 2, 'mg cos θ', { c: C.s, g: 13, a: 'end' }));
}
function figMolla() {
 return G({ h: 200, alt: 'Forza della molla in funzione della lunghezza: retta che scende e vale zero alla lunghezza di riposo. Più corta spinge, più lunga tira indietro.', x: [0, 10, 'x'], y: [-5, 5, 'F_x'], sx: 24, curve: [{ f: function (x) { return -(x - 5); }, da: 1.2, a: 8.8, c: C.d }], seg: [[0, 0, 9.6, 0, C.mu, 1]], punti: [[5, 0, C.s]], testi: [[5.2, 0.7, 'riposo: x = ℓ_0', { c: C.s }], [3, 3, 'compressa: spinge', {}], [4.4, -3.4, 'allungata: tira', { a: 'middle' }]] });
}
function figLibro() {
 return [T.svg(180, 210, 'Sul libro agiscono due forze: il peso verso il basso e la normale verso l’alto. Sono sullo stesso corpo.', s(90, 18, 'sul libro', { a: 'middle', b: 1 }) + cassa(56, 96, 68, 24, 'libro') + F(90, 96, 90, 38, C.p) + F(90, 120, 90, 178, C.d) + s(98, 48, 'N: dal', { c: C.p, g: 13 }) + s(98, 64, 'tavolo', { c: C.p, g: 13 }) + s(98, 172, 'mg: dalla', { c: C.d, g: 13 }) + s(98, 188, 'Terra', { c: C.d, g: 13 })),
  T.svg(180, 210, 'Le due reazioni stanno altrove: il libro spinge il tavolo verso il basso e attira la Terra verso l’alto.', s(90, 18, 'sugli altri', { a: 'middle', b: 1 }) + suolo(14, 166, 62) + L(22, 62, 22, 104, C.mu) + L(158, 62, 158, 104, C.mu) + F(90, 64, 90, 112, C.p) + s(98, 92, '−N: sul', { c: C.p, g: 13 }) + s(98, 108, 'tavolo', { c: C.p, g: 13 }) + arco(90, 260, 90, 40, 140, C.mu) + F(90, 190, 90, 134, C.d) + s(98, 152, 'sulla Terra', { c: C.d, g: 13 }) + s(90, 205, 'Terra', { a: 'middle', g: 13 }))];
}
function figCavallo() {
 return T.svg(340, 170, 'Carro e cavallo. Le due forze fra loro sono uguali e opposte; il terreno spinge il cavallo in avanti e frena appena il carro.', suolo(8, 332, 120) + cassa(44, 74, 76, 34, 'carro') + P(62, 113, 7, C.mu) + P(102, 113, 7, C.mu) + cassa(206, 74, 76, 34, 'cavallo') + L(216, 108, 216, 120, C.tx) + L(272, 108, 272, 120, C.tx) + F(120, 84, 160, 84, C.s) + F(206, 84, 166, 84, C.s) + F(44, 116, 22, 116, C.d) + F(272, 116, 332, 116, C.ok) + s(163, 70, '+T e −T', { a: 'middle', c: C.s, g: 13 }) + s(8, 142, 'attrito sulle ruote', { c: C.d, g: 13 }) + s(332, 142, 'il terreno spinge', { a: 'end', c: C.ok, g: 13 }) + s(170, 30, 'conta solo la somma su ciascun corpo', { a: 'middle', g: 13 }));
}
function figAtwood() {
 return [T.svg(170, 220, 'Due masse appese ai capi di una fune che passa su una carrucola fissa: la più pesante scende.', suolo(40, 130, 14) + L(85, 14, 85, 44, C.mu) + arco(85, 54, 24, 0, 360, C.tx) + P(85, 54, 3, C.tx) + L(61, 54, 61, 120, C.tx) + L(109, 54, 109, 90, C.tx) + cassa(42, 120, 38, 36, 'm_1') + cassa(94, 90, 30, 28, 'm_2') + F(28, 128, 28, 162, C.s) + F(140, 116, 140, 84, C.s) + s(14, 150, 'a', { c: C.s, b: 1 }) + s(148, 104, 'a', { c: C.s, b: 1 })),
  T.svg(170, 220, 'I due diagrammi di corpo libero: su ciascuna massa la tensione T verso l’alto e il peso verso il basso.', [[50, 'm_1', 58, 72], [122, 'm_2', 58, 46]].map(function (q) { return P(q[0], 110, 9, C.tx) + F(q[0], 101, q[0], 101 - q[2], C.p) + F(q[0], 119, q[0], 119 + q[3], C.d) + s(q[0] + 9, 62, 'T', { c: C.p, b: 1 }) + s(q[0] + 14, 115, q[1], {}) + s(q[0] + 9, 116 + q[3], q[1] + 'g', { c: C.d, b: 1 }); }).join('') + s(85, 20, 'corpo libero', { a: 'middle', b: 1 }))];
}
function figMobile() {
 return T.svg(330, 240, 'Fune fissata al soffitto che scende, gira sotto una carrucola mobile a cui è appesa la massa 1, risale su una carrucola fissa e regge la massa 2.', suolo(40, 260, 16) + L(70, 16, 70, 130, C.tx) + L(114, 130, 114, 56, C.tx) + arco(92, 130, 22, 180, 360, C.tx) + arco(92, 130, 18, 0, 360, C.mu) + P(92, 130, 3, C.tx) + arco(140, 56, 26, 0, 180, C.tx) + arco(140, 56, 22, 0, 360, C.mu) + L(140, 16, 140, 56, C.mu) + L(166, 56, 166, 104, C.tx) + L(92, 130, 92, 172, C.tx) + cassa(70, 172, 44, 38, 'm_1') + cassa(150, 104, 32, 30, 'm_2') +
  F(218, 16, 218, 130, C.s) + F(286, 16, 286, 104, C.s) + s(226, 84, 'y_1', { c: C.s, b: 1 }) + s(294, 66, 'y_2', { c: C.s, b: 1 }) + F(58, 124, 58, 84, C.p) + s(40, 104, 'T', { c: C.p, b: 1 }) + F(126, 124, 126, 86, C.p) + s(130, 122, 'T', { c: C.p, b: 1 }) + s(200, 170, 'm_1: due tratti', { g: 13 }) + s(200, 190, 'm_2: uno solo', { g: 13 }));
}
function figFrenate() {
 var X = [0, 21, 't (s)'], tx = [[5, '5'], [10, '10'], [20, '20']];
 return [G({ h: 200, titolo: 'Velocità', alt: 'Tre frenate con la stessa forza iniziale: attrito costante si ferma a 5 secondi; resistenza lineare scende in fretta; resistenza quadratica scende piano e resta sempre sopra.', x: X, y: [0, 12, 'v (m/s)'], tx: tx, ty: [[10, '10'], [5, '5']], curve: [{ f: function (t) { return 10 - 2 * t; }, da: 0, a: 5, c: C.mu }, { f: function (t) { return 10 * Math.exp(-t / 5); }, da: 0, a: 20, c: C.p }, { f: function (t) { return 10 / (1 + t / 5); }, da: 0, a: 20, c: C.d }], testi: [[11, 4.6, '−kv²', { c: C.d }], [9.6, 2.1, '−bv', { c: C.p }], [0.3, 0.6, 'cost.', { c: C.mu }]] }),
  G({ h: 200, titolo: 'Strada', alt: 'La strada con attrito costante si ferma a 25 metri, con resistenza lineare tende a 50, con quella quadratica continua a crescere.', x: X, y: [0, 95, 'x (m)'], tx: tx, ty: [[25, '25'], [50, '50']], curve: [{ f: function (t) { return t < 5 ? 10 * t - t * t : 25; }, da: 0, a: 20, c: C.mu }, { f: function (t) { return 50 * (1 - Math.exp(-t / 5)); }, da: 0, a: 20, c: C.p }, { f: function (t) { return 50 * Math.log(1 + t / 5); }, da: 0, a: 20, c: C.d }], seg: [[0, 50, 20.4, 50, C.mu, 1]], testi: [[10.5, 66, '−kv²', { c: C.d, a: 'end' }], [14.5, 37, '−bv', { c: C.p }], [12, 16, 'costante', { c: C.mu }]] })];
}

SITO.teoria('fisica', 'b3', {
'c4': { filo: 'Finora hai descritto il moto, adesso ne cerchi la <b>causa</b>. La catena del capitolo 2 guadagna un anello all’inizio: dalle forze ricavi l’accelerazione, e da lì in poi sai già fare tutto. La parte difficile non sono i conti ma scegliere <b>quale corpo</b> guardi e <b>quali forze</b> ci agiscono davvero. Segue le lezioni (libro, p. 74–96).' },

'c4-1': { domanda: 'Un disco scivola sul ghiaccio a velocità costante. Quale forza lo spinge in avanti?', pezzi: [
 ['p', 'Nessuna. È la risposta che dà più fastidio, perché nella vita se smetti di spingere le cose si fermano. Ma si fermano <b>per colpa dell’attrito</b>, non perché manchi la spinta. Tolto l’attrito, il disco va avanti da solo per sempre.'],
 ['h', 'Prima legge'],
 ['f', SF + ' = 0 &nbsp; ⟺ &nbsp; ' + V('v') + ' = costante', [[SF, 'somma vettoriale di <b>tutte</b> le forze sul corpo (il libro scrive ' + V('F') + '<sub>r</sub>)'], ['costante', 'modulo, direzione e verso: fermo, o rettilineo uniforme']]],
 ['p', 'La domanda giusta non è «che cosa lo fa muovere?» ma «che cosa gli fa <b>cambiare</b> velocità?». Stare fermi è solo il caso in cui la velocità costante vale zero.'],
 ['h', 'Vale per chi guarda da dove'],
 ['p', 'Metti un tavolo liscio su un carrello, con un disco sopra. Il carrello parte e accelera con accelerazione A. Sul disco non c’è nessuna forza orizzontale. Da terra lo vedi andare avanti come prima. Dal carrello lo vedi accelerare all’indietro, <b>senza che nessuno lo tocchi</b> (libro, p. 75).'],
 ['fig', figCarrello(), 'Stesso disco, due osservatori. Chi sta sul carrello misura un’accelerazione −A che nessuna forza spiega.'],
 ['p', 'Un riferimento in cui la prima legge funziona si chiama <b>inerziale</b>. Basta un corpo libero che accelera senza motivo per scartarlo. Chi si muove di moto rettilineo uniforme rispetto a un riferimento inerziale è inerziale anche lui: l’hai visto nel moto relativo, le accelerazioni sono uguali. Chi accelera, frena o gira, no.'],
 ['idea', 'La prima legge non è un caso particolare della seconda. Serve prima: ti dice <b>dove</b> puoi usare la seconda. Senza un riferimento inerziale, forza e accelerazione non vanno più d’accordo.'],
 ['p', 'Il laboratorio non lo è del tutto, perché la Terra gira. Per una biglia che cade dal tavolo l’effetto è più piccolo degli errori di misura, quindi lo trattiamo come inerziale. Per i cicloni non si può (libro, p. 82).'],
 ['h', 'Equilibrio: la prima legge per fare i conti'],
 ['p', 'Se un corpo sta fermo e resta fermo, le forze si annullano, asse per asse:'],
 ['f', 'ΣF_x = 0 &nbsp; ΣF_y = 0', [['attenzione', 'equilibrio non vuol dire «nessuna forza»: vuol dire somma zero']]],
 ['es', 'la lampada (numeri inventati)', 'Una lampada di 10 kg pende da due cavi, uno a 30° e uno a 60° dal soffitto. Quanto tira ciascuno?', [
  'Peso: 10 · 9,81 = 98,1 N. T₁ è il cavo a 30°, T₂ quello a 60°.',
  'Orizzontale: T₁ cos 30° = T₂ cos 60°, quindi T₂ = √3 T₁.',
  'Verticale: T₁ sin 30° + T₂ sin 60° = 98,1. Con T₂ = √3 T₁ diventa T₁ (0,5 + 1,5) = 98,1.',
  'T₁ = 98,1/2 = 49 N. T₂ = 1,732 · 49,05 = 85 N.'],
  '49 N e 85 N. La somma dei moduli è 134, più del peso: le due spinte di lato si annullano fra loro.'],
 ['fig', figLampada(), 'Il cavo più ripido porta quasi tutto il peso. I due cavi tirano di lato con la stessa forza, uno contro l’altro.'],
 ['p', 'Il caso estremo: un filo da bucato quasi orizzontale con un peso in mezzo. Con i due tratti inclinati di θ, T = mg/(2 sin θ). A 5°, per gli stessi 10 kg, T = 98,1/(2 · 0,08716) = 563 N. Tenderlo proprio dritto richiederebbe una forza infinita: per questo i fili fanno sempre la pancia.'],
 ['err', 'Aggiungere una «forza del moto» nel verso della velocità. Un pallone in volo, dopo il calcio, non ha più nessuna spinta: ha solo il peso (e l’aria). Ogni forza deve avere un <b>autore</b>: se non sai dire chi la fa, non esiste.'],
 ['ricorda', ['La prima legge, con la parola «risultante».', 'Che cos’è un riferimento inerziale e come si scarta uno che non lo è.', 'Perché non è un doppione della seconda.', 'Come si scrive l’equilibrio nel piano.']],
 ['prova', [
  ['Un paracadutista scende a velocità costante. Quanto vale la forza dell’aria?', 'Quanto il peso, verso l’alto. Velocità costante, quindi risultante zero.'],
  ['Il treno frena e lo zaino a terra scivola in avanti. Chi lo spinge?', 'Nessuno. Continua alla velocità che aveva mentre il treno rallenta sotto di lui. È il treno a non essere inerziale.'],
  ['Un’auto fa una curva a 50 all’ora fissi. La risultante è zero?', 'No: la velocità cambia direzione. Serve una forza verso l’interno, ed è l’attrito delle gomme.']]]
] },

'c4-2': { domanda: 'Una forza ti tira verso destra. Ti stai muovendo verso destra?', pezzi: [
 ['p', 'Non si sa. Potresti andare a sinistra e star rallentando. La forza non decide la velocità, decide <b>come cambia</b>.'],
 ['h', 'Seconda legge'],
 ['f', SF + ' = m' + V('a') + ' = m ' + fr('d²' + V('r'), 'dt²'), [['m', 'massa (kg): quanto è difficile cambiargli velocità'], ['ipotesi', 'riferimento inerziale, massa costante'], ['1 N', 'la forza che dà 1 m/s² a 1 kg']]],
 ['fig', figVersi(), 'Tre corpi che vanno a destra. La forza totale dice solo se la velocità cresce, cala o resta com’è.'],
 ['p', 'È un’uguaglianza fra vettori: accelerazione e forza totale hanno sempre la stessa direzione e lo stesso verso. Si usa per componenti, ΣF_x = ma_x e ΣF_y = ma_y, e ogni asse va per conto suo.'],
 ['idea', 'Leggila da sinistra a destra: le forze sono la causa, l’accelerazione è l’effetto. «ma» <b>non è una forza</b>: non va mai disegnato fra le frecce.'],
 ['p', 'La massa non è il peso. Sulla Luna pesi sei volte meno, ma una boccia da bowling che ti arriva addosso fa male uguale: la massa è la stessa.'],
 ['h', 'La forma vera: quantità di moto'],
 ['f', SF + ' = ' + fr('d' + V('p'), 'dt') + ' &nbsp; ' + V('p') + ' = m' + V('v'), [[V('p'), 'quantità di moto (kg m/s)'], ['quando serve', 'se la massa cambia, F = ma non basta: razzi, nastri (Blocco 6)']]],
 ['p', 'Se m è costante esce dalla derivata e torni a ma. Se integri nel tempo trovi l’<b>impulso</b>: quanto cambia ' + V('p') + ' in tutto.'],
 ['f', 'Δ' + V('p') + ' = ' + intg('t₁', 't₂') + SF + ' dt', [['F costante', 'diventa F Δt'], ['nel grafico', 'area sotto F(t)']]],
 ['es', 'un calcio al pallone (numeri inventati)', 'Pallone da 0,40 kg fermo. La forza del piede sale fino a 2000 N e torna a zero in tutto in 10 ms, come un triangolo. A che velocità parte?', [
  'Impulso = area del triangolo: ½ · 0,010 · 2000 = 10 N·s.',
  'Δp = 10, e partiva da fermo: v = 10/0,40 = 25 m/s.'],
  '25 m/s, cioè 90 km/h. La forma esatta della forza non serve: conta solo l’area.'],
 ['fig', figImpulso(), 'L’area sotto la forza è la quantità di moto trasferita. Stessa area in più tempo vuol dire forza più piccola: è quello che fa un airbag.'],
 ['h', 'Dalla forza al moto: guarda da che cosa dipende'],
 ['p', 'Trovata a = F/m, sei di nuovo nel capitolo 2. La domanda è la stessa: <b>da che cosa dipende la forza?</b>'],
 ['tab', ['La forza dipende da', 'Che cosa fai', 'Esempio'], [['niente', 'accelerazione costante', 'peso'], ['t', 'm v = m v₀ + ∫ F dt', 'motore che sale di giri'], ['x', '½mv² − ½mv₀² = ∫ F dx', 'molla'], ['v', 'separi v e t, oppure v e x', 'aria, acqua (pagina 6)']]],
 ['p', 'Se la forza gira o cambia direzione nel tempo, scrivi F_x(t) e F_y(t) e integra un asse alla volta.'],
 ['passi', 'Il caso F(x)', [['m ' + fr('dv', 'dt') + ' = F(x)', 'così non si integra: ci sono tre variabili'], ['m v ' + fr('dv', 'dx') + ' = F(x)', 'regola della catena: dv/dt = v dv/dx'], ['m v dv = F(x) dx', 'v da una parte, x dall’altra'], ['½mv² − ½mv₀² = ' + intg('x₀', 'x') + 'F dx′', 'nel Blocco 5 si chiamerà lavoro']]],
 ['es', 'la molla che lancia (numeri inventati)', 'Una molla con k = 200 N/m, compressa di 10 cm, spinge una pallina da 50 g su un piano liscio. A che velocità si stacca?', [
  'La forza cambia mentre la molla si allunga: non puoi usare v² = 2ax.',
  '∫ F dx = ½ · 200 · 0,10² = 1 J, l’area sotto F = kx fra 0 e 0,10.',
  '½ · 0,050 · v² = 1, quindi v² = 40.'],
  'v = 6,32 m/s. Si stacca alla lunghezza di riposo, dove la spinta è finita.'],
 ['err', 'Usare le formule con a costante quando la forza cambia. Prima di scrivere x = ½at² guarda F: se dentro c’è x, v oppure t, si integra.'],
 ['ricorda', ['La seconda legge, per componenti, con le ipotesi.', 'Perché ma non è una forza.', 'La forma con dp/dt e quando è necessaria.', 'Che cos’è l’impulso, anche sul grafico.', 'Il trucco v dv/dx.']],
 ['prova', [
  ['Lanci una palla in alto. In cima è ferma: la forza su di lei è zero?', 'No, c’è sempre il peso. È zero la velocità, non l’accelerazione.'],
  ['Forza F = kt su un corpo fermo su un piano liscio. v(t)?', 'mv = ∫ kt dt = ½kt², quindi v = kt²/(2m). Cresce col quadrato del tempo.'],
  ['Su un corpo agiscono 3 N verso est e 4 N verso nord. Massa 2 kg. Accelerazione?', 'Risultante √(9 + 16) = 5 N, quindi 2,5 m/s², nella direzione della risultante: 53° sopra l’est.']]]
] },

'c4-3': { domanda: 'Ti pesi in ascensore mentre parte verso l’alto. La bilancia segna di più: sei ingrassato?', pezzi: [
 ['p', 'No. La bilancia non misura il peso: misura <b>quanto la schiacci</b>, cioè la normale N. Quando l’ascensore accelera, N e mg smettono di essere uguali.'],
 ['h', 'Le quattro forze di quasi tutti gli esercizi'],
 ['tab', ['Forza', 'Direzione', 'Quanto vale'], [['peso', 'giù, sempre', 'mg'], ['normale N', 'perpendicolare alla superficie; spinge soltanto', 'si ricava'], ['tensione T', 'lungo la fune; tira soltanto', 'si ricava'], ['molla', 'verso la lunghezza di riposo', 'k per la deformazione']]],
 ['p', 'Peso e molla hanno una formula. N e T no: sono <b>incognite</b>, valgono quanto serve per far rispettare il vincolo (non entrare nel tavolo, non allungare la fune).'],
 ['idea', 'N non è mg. N è quello che esce dalla seconda legge scritta lungo la perpendicolare alla superficie. Qualche volta viene mg, ma devi scoprirlo ogni volta.'],
 ['h', 'L’ascensore'],
 ['fig', figAscensore(), 'Il peso è sempre lungo uguale. È N che si adatta all’accelerazione della cabina.'],
 ['f', 'N − mg = ma &nbsp; → &nbsp; N = m(g + a)', [['a', 'accelerazione della cabina, positiva verso l’alto: conta quella, <b>non</b> la velocità'], ['a = −g', 'caduta libera: N = 0, galleggi']]],
 ['es', 'la bilancia (numeri inventati)', 'Massa 70 kg. Che cosa segna la bilancia (in newton) se la cabina accelera di 2 m/s² verso l’alto? E se accelera di 2 m/s² verso il basso?', [
  'Verso l’alto: 70 · (9,81 + 2) = 827 N.',
  'Verso il basso: 70 · (9,81 − 2) = 547 N.',
  'A velocità costante, in salita o in discesa: 70 · 9,81 = 687 N.'],
  '827 N, 547 N. Una cabina che sale rallentando ha a verso il basso: segna meno, anche se sta salendo.'],
 ['h', 'Una forza storta cambia N'],
 ['p', 'Se spingi una cassa verso il basso di traverso, la schiacci anche a terra: N cresce. Se la tiri verso l’alto, N cala. Con F inclinata di φ rispetto all’orizzontale:'],
 ['f', 'N = mg + F sin φ &nbsp; (spingi in giù)<br>N = mg − F sin φ &nbsp; (tiri in su)', [['distacco', 'se N verrebbe negativa, il corpo si è già staccato: N non tira. La condizione limite è N = 0']]],
 ['es', 'spingere o tirare (numeri inventati)', 'Cassa da 10 kg su un piano liscio, forza di 50 N a 30° dall’orizzontale. N e accelerazione nei due casi?', [
  'Componenti: orizzontale 50 · 0,8660 = 43,3 N; verticale 50 · 0,5 = 25 N.',
  'Spingendo in giù: N = 98,1 + 25 = 123 N. Tirando in su: N = 98,1 − 25 = 73,1 N.',
  'Accelerazione: 43,3/10 = 4,33 m/s² in tutti e due.'],
  'Senza attrito cambia solo N. Con l’attrito, che dipende da N, tirare conviene: lo vedrai nel Blocco 4.'],
 ['h', 'Il piano inclinato'],
 ['fig', figPiano(), 'Assi lungo il piano e perpendicolari al piano: così l’accelerazione sta su un asse solo e devi scomporre soltanto il peso.'],
 ['f', 'lungo il piano: mg sin θ = ma<br>perpendicolare: N − mg cos θ = 0', [['risultato', 'a = g sin θ e N = mg cos θ, senza attrito'], ['massa', 'nell’accelerazione sparisce']]],
 ['p', 'Seno o coseno? Non a memoria: pensa a un piano <b>quasi orizzontale</b>. La spinta lungo il piano deve sparire, quindi è il seno. È il consiglio del libro (p. 89): mai disegnare l’angolo a 45°, perché lì non distingui più.'],
 ['h', 'La molla'],
 ['fig', figMolla(), 'La forza va sempre contro la deformazione. La pendenza è −k: molla dura, retta ripida.'],
 ['f', 'F_x = −k (x − ℓ₀)', [['k', 'costante elastica (N/m)'], ['ℓ₀', 'lunghezza di riposo'], ['limite', 'vale per deformazioni piccole; un elastico tira ma non spinge']]],
 ['p', 'Appendi una massa: la molla si allunga finché kΔ = mg. Con k = 200 N/m e 2 kg, Δ = 19,62/200 = 0,098 m. Se misuri le distanze da <b>quel</b> punto, il peso sparisce dalle equazioni e resta mẍ = −kx. Quella è l’equazione delle oscillazioni.'],
 ['h', 'La fune'],
 ['p', 'Per un pezzetto di fune senza massa la somma delle forze deve essere zero anche se accelera: le due tensioni ai capi sono uguali. Vale se la fune è leggera e se le carrucole non hanno massa né attrito. Se la carrucola ha massa, no: Blocco 7.'],
 ['err', 'Scrivere N = mg per abitudine. Falso sul piano inclinato, in ascensore, con una forza obliqua, in una curva. Controlla sempre l’asse perpendicolare.'],
 ['ricorda', ['Le quattro forze: direzione e se hanno una formula o si ricavano.', 'N in ascensore, ricavata, e in caduta libera.', 'Il piano inclinato, con il controllo «quasi orizzontale».', 'Quando la tensione è uguale in tutta la fune.', 'Il segno meno di Hooke.']],
 ['prova', [
  ['Che condizione scrivi per dire «il corpo si stacca dal piano»?', 'N = 0. Finché N è positiva c’è contatto.'],
  ['Una molla tira un corpo. Tagli la molla a metà: k?', 'Raddoppia. Con la stessa forza ogni metà si allunga la metà.'],
  ['Su un piano inclinato liscio un corpo sale perché l’hai lanciato. L’accelerazione?', 'Sempre g sin θ verso il basso del piano: le forze sono le stesse della discesa.']]]
] },

'c4-4': { domanda: 'Il cavallo tira il carro, e il carro tira il cavallo indietro con la stessa forza. Come fanno a partire?', pezzi: [
 ['p', 'Perché quelle due forze stanno su <b>due corpi diversi</b>. Per sapere se il carro parte guardi solo le forze sul carro. Quella che il carro fa al cavallo non c’entra.'],
 ['h', 'Terza legge'],
 ['f', V('F') + '<sub>A→B</sub> = −' + V('F') + '<sub>B→A</sub>', [['A→B', 'forza che A fa su B'], ['sempre', 'in ogni istante, anche se i corpi accelerano o hanno masse diversissime']]],
 ['p', 'Le forze sono <b>interazioni</b>: nascono sempre in coppia. Per trovare la compagna di una forza scambia i due nomi. «La Terra attira me» diventa «io attiro la Terra». «Il tavolo spinge il libro» diventa «il libro spinge il tavolo».'],
 ['fig', figCavallo(), 'Fra carro e cavallo le forze sono uguali. Parte tutto perché il terreno spinge il cavallo in avanti più di quanto il carro lo trattenga.'],
 ['p', 'Il cavallo spinge il terreno all’indietro con gli zoccoli; il terreno spinge il cavallo in avanti. È l’unica forza esterna in avanti sul sistema. Sul ghiaccio non partirebbero.'],
 ['h', 'Il tranello del libro sul tavolo'],
 ['p', 'Peso e normale sul libro sono uguali e opposti. Sono azione e reazione? <b>No</b>: agiscono tutti e due sul libro. Sono uguali per un altro motivo, l’equilibrio, e in ascensore smettono di esserlo. Le coppie vere restano uguali sempre.'],
 ['fig', figLibro(), 'Due coppie: tavolo su libro con libro su tavolo, Terra su libro con libro su Terra. Mai due forze della stessa coppia sullo stesso corpo.'],
 ['tab', ['Forza', 'La sua reazione'], [['la Terra attira la mela', 'la mela attira la Terra'], ['la fune tira la massa', 'la massa tira la fune'], ['la gomma spinge l’asfalto indietro', 'l’asfalto spinge la gomma avanti'], ['il razzo spinge i gas indietro', 'i gas spingono il razzo avanti']]],
 ['idea', 'Tre controlli per una coppia vera: stesso tipo di forza, <b>due corpi diversi</b>, nomi scambiati. Se ne manca uno non è una coppia.'],
 ['h', 'Forze uguali, effetti diversi'],
 ['p', 'Se la mela attira la Terra quanto la Terra attira lei, perché cade solo la mela? Perché la <b>forza</b> è uguale ma la massa no. Tu, con 70 kg, attiri la Terra con 687 N. Divisi per la sua massa, circa 6 · 10²⁴ kg, danno 10⁻²² m/s²: nessuno strumento la vede.'],
 ['es', 'due pattinatori (numeri inventati)', 'Anna (50 kg) spinge Bruno (75 kg) con 150 N sul ghiaccio. Accelerazioni?', [
  'Su Bruno: 150/75 = 2 m/s².',
  'Su Anna, per la terza legge, altri 150 N nel verso opposto: 150/50 = 3 m/s².'],
  'Si allontanano tutti e due, il più leggero più in fretta. Non importa chi dei due «ha spinto».'],
 ['h', 'Forze interne ed esterne'],
 ['p', 'Se prendi come sistema <b>tutti e due</b> i corpi, le loro forze reciproche si cancellano: sono interne. Restano solo quelle che vengono da fuori. Ti dà l’accelerazione dell’insieme in una riga, poi torni a un corpo solo per trovare la forza di contatto.'],
 ['es', 'due casse a contatto (numeri inventati)', 'Su un piano liscio una cassa da 2 kg tocca una da 3 kg. Spingi quella da 2 con 20 N. Accelerazione, e forza fra le due? E spingendo dall’altra parte?', [
  'Insieme: 20/(2 + 3) = 4 m/s².',
  'Sulla cassa da 3 kg agisce solo la spinta dell’altra: 3 · 4 = 12 N.',
  'Controllo sulla prima: 20 − 12 = 8 N, e 2 · 4 = 8. Torna.',
  'Dall’altra parte: stessa accelerazione, ma ora la spinta fra le casse muove i 2 kg: 2 · 4 = 8 N.'],
  '4 m/s² sempre; 12 N oppure 8 N. La forza di contatto è quella che serve a muovere <b>quello che sta davanti</b>.'],
 ['p', 'Un treno è la stessa cosa: ogni gancio tira tutto quello che ha dietro. Per questo il più sollecitato è quello subito dopo il locomotore.'],
 ['err', 'Dire che azione e reazione «si annullano». Si annullano solo le forze sullo <b>stesso</b> corpo. L’errore gemello è credere che la spinta passi intera da una cassa all’altra: sulla seconda non arrivano 20 N ma 12.'],
 ['ricorda', ['La terza legge con i due pedici.', 'La reazione al peso e la reazione alla normale.', 'Perché peso e normale non sono una coppia.', 'Come si trova la forza di contatto fra due corpi spinti.']],
 ['prova', [
  ['Un camion urta un moscerino. Chi riceve la forza più grande?', 'Nessuno dei due: sono uguali. È l’accelerazione del moscerino a essere enorme.'],
  ['Due persone tirano una fune, 200 N ciascuna, e nessuno si muove. Tensione?', '200 N, non 400. Se legassi un capo al muro, il muro tirerebbe con 200 N: stessa situazione.'],
  ['Una massa appesa a una fune è ferma. La reazione alla tensione sulla massa?', 'La forza con cui la massa tira la fune verso il basso. Non il peso: quello viene dalla Terra.']]]
] },

'c4-5': { domanda: 'Due secchi da 3 kg e 2 kg appesi a una carrucola. La fune tira quanto pesa il primo, quanto il secondo, o una via di mezzo?', pezzi: [
 ['p', 'Una via di mezzo. Il secchio da 2 kg sale, quindi la fune lo tira <b>più</b> del suo peso. Quello da 3 scende, quindi lo tira <b>meno</b>. Prima di qualunque conto hai già i due estremi fra cui deve cadere T.'],
 ['h', 'Il metodo'],
 ['ul', ['<b>Riferimento e assi</b>, uno per corpo se conviene, con il verso positivo scritto sul disegno.', '<b>Corpo libero</b>: un disegno per ogni corpo, da solo, con tutte e sole le forze che agiscono <b>su di lui</b>.', '<b>Seconda legge</b> per ogni corpo, un asse alla volta.', '<b>Vincoli</b>: le relazioni fra le accelerazioni imposte da funi, aste e superfici.', '<b>Conta</b>: tante equazioni quante incognite. Se ne manca una, è un vincolo.', '<b>Controlla</b>: unità, segni, casi limite.']],
 ['p', 'Sono i passaggi del libro (p. 82), con il conteggio messo in evidenza: è quello che ti sblocca quando il sistema «non si chiude».'],
 ['h', 'La macchina di Atwood'],
 ['fig', figAtwood(), 'Prima la situazione, poi i due corpi da soli. La tensione è la stessa sui due lati: fune leggera, carrucola ideale.'],
 ['passi', 'Trovare a e T', [['m₁g − T = m₁a', 'corpo 1, positivo verso il basso'], ['T − m₂g = m₂a', 'corpo 2, positivo verso l’alto: stesso a, è il vincolo'], ['(m₁ − m₂)g = (m₁ + m₂)a', 'sommi: T sparisce, è interna'], ['a = ' + fr('m₁ − m₂', 'm₁ + m₂') + ' g', ''], ['T = ' + fr('2m₁m₂', 'm₁ + m₂') + ' g', 'rimetti a in una delle due']].map(function (q) { return [q[0], q[1] || 'la spinta è la differenza dei pesi, ma muovi tutte e due le masse']; })],
 ['es', 'i due secchi (numeri inventati)', 'm₁ = 3 kg, m₂ = 2 kg. a e T?', [
  'a = (3 − 2)/(3 + 2) · 9,81 = 1,96 m/s².',
  'T = 2 · 3 · 2/5 · 9,81 = 23,5 N.',
  'Controllo: i pesi sono 29,4 N e 19,6 N. T sta in mezzo.'],
  '1,96 m/s² e 23,5 N.'],
 ['p', '<b>Casi limite</b>, da fare sempre. Masse uguali: a = 0 e T = mg, fermo. m₂ = 0: a = g e T = 0, caduta libera. Se la tua formula non li rispetta, è sbagliata.'],
 ['h', 'Il vincolo si scrive con la lunghezza della fune'],
 ['p', 'Con una carrucola sola «uno sale quanto scende l’altro» lo vedi a occhio. Con una carrucola <b>mobile</b> no. Il metodo che non sbaglia mai: scrivi la lunghezza della fune come somma dei tratti, e dì che è costante.'],
 ['fig', figMobile(), 'La fune scende dal soffitto, gira sotto la carrucola di m₁, risale e va a m₂. Le coordinate si misurano dal soffitto verso il basso.'],
 ['passi', 'Vincolo e tensioni', [['y₁ + y₁ + y₂ = costante', 'due tratti lunghi circa y₁ e uno y₂; il resto non cambia'], ['2a₁ + a₂ = 0', 'derivi due volte'], ['m₁g − 2T = m₁a₁', 'sulla carrucola mobile tirano due tratti'], ['m₂g − T = m₂a₂', 'sul corpo 2 uno solo'], ['a₁ = ' + fr('m₁ − 2m₂', 'm₁ + 4m₂') + ' g', 'tre equazioni, tre incognite']]],
 ['es', 'scende il più leggero (numeri inventati)', 'm₁ = 6 kg sulla carrucola mobile, m₂ = 4 kg al capo libero. Da fermi, chi scende?', [
  'Equilibrio: servirebbe m₁ = 2m₂ = 8 kg. Con 6 kg vince m₂.',
  'a₁ = (6 − 8)/(6 + 16) · 9,81 = −0,892 m/s²: m₁ sale.',
  'a₂ = −2a₁ = 1,78 m/s²: m₂ scende, il doppio più in fretta.',
  'T = 4 · (9,81 − 1,784) = 32,1 N.'],
  'Scende m₂, che è più leggero. La carrucola mobile gli raddoppia la forza e gli fa pagare il doppio di strada.'],
 ['p', 'Se la carrucola mobile regge <b>due</b> masse, la regola «una sale quanto scende l’altra» vale solo rispetto al centro della carrucola, che si muove. Con la lunghezza delle funi non ti serve ricordartelo (libro, p. 86). E una carrucola senza massa ha forza totale zero: T sopra = 2T sotto.'],
 ['h', 'Altri vincoli'],
 ['ul', ['<b>Asta</b> che trasla: i due estremi hanno la stessa accelerazione.', '<b>Superficie</b>: il corpo non ci entra, quindi l’accelerazione perpendicolare alla superficie è quella della superficie.', '<b>Piano inclinato mobile</b> (cuneo): scrivi l’accelerazione del blocco come quella del cuneo più quella lungo il piano, con la regola del moto relativo. Poi proietta sugli assi fermi.']],
 ['err', 'Mettere T = m₂g perché «la fune regge m₂». Vero solo se è fermo o va a velocità costante. Secondo errore: disegnare sul corpo le forze che lui fa sugli altri.'],
 ['idea', 'Il sistema intero ti dà in fretta l’accelerazione, il corpo singolo ti dà le forze interne. Quasi tutti i problemi si fanno alternando le due viste.'],
 ['ricorda', ['I passi del metodo, in ordine.', 'Atwood ricavata, con i due casi limite.', 'Come si scrive il vincolo con la lunghezza della fune.', 'Perché sulla carrucola mobile tira 2T.', 'Fra quali valori deve stare T.']],
 ['prova', [
  ['Massa m₁ su un tavolo liscio, collegata con una carrucola a m₂ che pende. a?', 'a = m₂g/(m₁ + m₂): spinge solo il peso di m₂, si muovono tutte e due. E T = m₁a, minore di m₂g.'],
  ['In Atwood tieni un secchio e poi lo lasci. La tensione cambia?', 'Sì. Se tieni quello da 3 kg, la fune regge i 2 kg fermi: 19,6 N. Quando lasci diventa 23,5 N.'],
  ['Tiri il capo libero con una forza di 19,6 N invece di appenderci 2 kg. Stessa accelerazione per l’altro secchio?', 'No, più grande. Con la mano T = 19,6 N esatti; il secchio da 2 kg deve accelerare anche se stesso, quindi la fune non trasmette tutto il suo peso.']]]
] },

'c4-6': { domanda: 'Spegni il motore della barca. Quanta strada fai ancora?', pezzi: [
 ['p', 'Dipende da <b>come</b> l’acqua frena. Se la forza è proporzionale a v ti fermi in uno spazio finito, anche se ci metti un tempo infinito. Se è proporzionale a v² il modello dice che non ti fermi mai. Vediamo perché.'],
 ['h', 'La forza dipende da v: due strade'],
 ['f', 'm ' + fr('dv', 'dt') + ' = F(v) &nbsp; oppure &nbsp; m v ' + fr('dv', 'dx') + ' = F(v)', [['prima', 'se ti chiedono un <b>tempo</b>: v e t'], ['seconda', 'se ti chiedono uno <b>spazio</b>: v e x, il tempo non compare']]],
 ['p', 'In tutti e due i casi porti quello che contiene v da una parte e integri fra gli estremi. Scegliere la strada giusta ti risparmia metà dei conti.'],
 ['h', 'Resistenza lineare: F = −bv'],
 ['passi', 'Tempo e spazio', [['m ' + fr('dv', 'dt') + ' = −bv &nbsp; → &nbsp; ' + fr('dv', 'v') + ' = −' + fr('b', 'm') + ' dt', 'separi'], ['v = v₀ e<sup>−bt/m</sup>', 'integri fra v₀ e v'], ['m v ' + fr('dv', 'dx') + ' = −bv &nbsp; → &nbsp; m dv = −b dx', 'adesso con lo spazio: v si semplifica'], ['v = v₀ − ' + fr('b', 'm') + ' x', 'la velocità cala <b>in linea retta</b> con la strada'], ['x_{tot} = ' + fr('m v₀', 'b'), 'metti v = 0']]],
 ['p', 'Il tempo caratteristico è τ = m/b: ogni τ secondi la velocità si divide per e, circa 2,72. Hai già visto questa forma nel Blocco 1 con a = −kv: qui k = b/m.'],
 ['h', 'Resistenza quadratica: F = −kv²'],
 ['passi', 'Tempo e spazio', [['m ' + fr('dv', 'dt') + ' = −kv² &nbsp; → &nbsp; ' + fr('dv', 'v²') + ' = −' + fr('k', 'm') + ' dt', 'separi'], [fr('1', 'v') + ' − ' + fr('1', 'v₀') + ' = ' + fr('k', 'm') + ' t', 'la primitiva di 1/v² è −1/v'], ['m v ' + fr('dv', 'dx') + ' = −kv² &nbsp; → &nbsp; ' + fr('dv', 'v') + ' = −' + fr('k', 'm') + ' dx', 'con lo spazio'], ['v = v₀ e<sup>−kx/m</sup>', 'esponenziale nella <b>strada</b>, non nel tempo'], ['x = ' + fr('m', 'k') + ' ln ' + fr('v₀', 'v'), 'la strada per scendere da v₀ a v: cresce senza limite']]],
 ['p', 'Una conseguenza utile: con kv² la strada per <b>dimezzare</b> la velocità è sempre la stessa, m ln 2/k, da qualunque velocità parti. È il conto di un proiettile che attraversa una lastra (libro, p. 91).'],
 ['es', 'tre modi di frenare (numeri inventati)', 'Barca da 500 kg a 10 m/s. Al momento in cui spegni la forza che frena è 1000 N in tutti e tre i casi: costante, −bv con b = 100 kg/s, −kv² con k = 10 kg/m. Velocità e strada dopo 5 s? E alla fine?', [
  'Costante: a = −1000/500 = −2 m/s². Dopo 5 s è ferma, dopo 10²/(2 · 2) = 25 m.',
  'Lineare: τ = 500/100 = 5 s. Dopo 5 s v = 10 · 0,3679 = 3,68 m/s e x = 50 · 0,6321 = 31,6 m. Alla fine: 500 · 10/100 = 50 m.',
  'Quadratica: 1/v = 1/10 + 10 · 5/500 = 0,2, quindi v = 5 m/s. Strada: m/k = 50 m, x = 50 · ln 2 = 34,7 m.',
  'Quadratica dopo 50 s: v = 0,909 m/s e x = 50 · ln 11 = 120 m, e va ancora.'],
  'Partono uguali, ma quando v cala la forza −kv² crolla per prima: quasi non frena più.'],
 ['fig', figFrenate(), 'Stessa forza al primo istante, poi tre storie diverse. La curva −kv² resta sempre sopra perché a bassa velocità v² è piccolissimo.'],
 ['p', 'Una barca vera si ferma lo stesso: a bassa velocità il freno diventa di nuovo proporzionale a v. Il modello −kv² vale finché vai abbastanza forte.'],
 ['h', 'Con un motore o con il peso'],
 ['p', 'Se oltre al freno c’è una spinta costante F₀, l’equazione è m dv/dt = F₀ − kv². Non serve risolverla per sapere dove finisce: la <b>velocità limite</b> è quella in cui le forze si pareggiano.'],
 ['f', 'F₀ − k v_{lim}² = 0 &nbsp; → &nbsp; v_{lim} = √(F₀/k)', [['con −bv', 'v_{lim} = F₀/b'], ['in caduta', 'al posto di F₀ metti mg']]],
 ['p', 'Poi conviene scrivere tutto con v_{lim}: m dv/dt = k (v_{lim}² − v²). Vedi subito il segno: sotto la velocità limite acceleri, sopra rallenti. Per il tempo separi con t, per lo spazio con v dv/dx, esattamente come prima.'],
 ['tab', ['Se cerchi', 'Parti da', 'Integrale che esce'], [['tempo, −bv', 'm dv/dt', 'logaritmo'], ['spazio, −bv', 'm v dv/dx', 'retta'], ['tempo, −kv²', 'm dv/dt', '1/v'], ['spazio, −kv²', 'm v dv/dx', 'logaritmo'], ['spazio, F₀ − kv²', 'm v dv/dx', 'logaritmo di v_{lim}² − v²']]],
 ['err', 'Il verso. La resistenza è sempre <b>contro la velocità</b>. In un lancio in alto, salendo peso e aria puntano tutti e due in giù; scendendo l’aria punta in su. Sono due equazioni diverse: non puoi usarne una sola per tutto il volo, perché v² non cambia segno da solo.'],
 ['idea', 'Prima di integrare fatti due domande: mi chiedono un tempo o uno spazio? E c’è una velocità limite? La prima sceglie l’equazione, la seconda ti dà un controllo gratis sul risultato.'],
 ['ricorda', ['Le due forme dell’equazione e quando usare ciascuna.', 'v(t) e spazio totale con −bv.', 'v(x) con −kv² e perché la strada non ha limite.', 'Come si trova la velocità limite senza integrare.', 'Perché salita e discesa sono due equazioni.']],
 ['prova', [
  ['Con −bv raddoppi la velocità iniziale. Strada totale? Tempo per dimezzare la velocità?', 'La strada raddoppia, x = mv₀/b. Il tempo non cambia: è sempre τ ln 2.'],
  ['Che dimensioni hanno b e k?', 'b: forza su velocità, kg/s. k: forza su velocità al quadrato, kg/m. Così m/b è un tempo e m/k una lunghezza.'],
  ['Lanci una palla in alto con l’aria. Ci mette più tempo a salire o a scendere?', 'A scendere. Alla stessa quota scendendo è sempre più lenta, perché intanto l’aria le ha tolto energia. Stessa strada, velocità più basse.']]]
] }
});
})(typeof window !== 'undefined' ? window : globalThis);
